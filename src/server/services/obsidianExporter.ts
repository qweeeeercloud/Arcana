import { lstat, readdir, readFile, realpath, rm, stat } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { resolveUniqueFilename, sanitizeFilename } from '../../shared/filename.js';
import { patchSpaceIndexMarkdown, renderObsidianSessionMarkdown } from '../../shared/obsidianMarkdown.js';
import type { VaultConfig, PalaceBatch } from '../../shared/types.js';
import { atomicWrite, isMissing, readJson, writeJson } from '../storage/atomicJson.js';
import type { PalaceDataStore } from '../storage/store.js';
import { imageAssetFile } from './imageService.js';

interface ArchiveManifest {
  sessionId: string;
  folder: string;
  note: string;
  images: Record<string, string>;
}
const pathKey = (path: string) => path.normalize('NFC').toLowerCase();
const same = (a: string, b: string) => pathKey(a) === pathKey(b);

function pathParts(value: string): string[] {
  if (value.includes('..')) throw new Error('归档路径不得包含 ..。');
  const parts = value.split(/[\\/]/u);
  if (parts.some(part => part.toLowerCase().trim().replace(/[. ]+$/u, '') === '18_memory')) throw new Error('18_memory 是受保护的共享记忆目录。');
  return parts;
}

function safeSubdirectory(value: string): string[] {
  const parts = pathParts(value);
  if (!parts.length || parts.some(part => !part || part === '.' || part !== sanitizeFilename(part, 255))) {
    throw new Error('归档子目录必须是合法的相对路径。');
  }
  return parts;
}

export async function validateVault(settings: Pick<VaultConfig, 'vaultPath' | 'notesDir' | 'imagesDir'>) {
  const { vaultPath, notesDir, imagesDir } = settings;
  pathParts(vaultPath);
  if (!isAbsolute(vaultPath)) throw new Error('请填写已有 Vault 的绝对路径。');
  const root = await realpath(vaultPath);
  pathParts(root);
  if (!(await stat(root)).isDirectory()) throw new Error('Vault 路径必须是目录。');
  const notes = safeSubdirectory(notesDir);
  const images = safeSubdirectory(imagesDir);
  const noteBase = join(root, ...notes);
  const imageBase = join(root, ...images);
  await Promise.all([checkSegments(root, noteBase, false), checkSegments(root, imageBase, false)]);
  return { root, noteBase, imageBase };
}

async function checkSegments(root: string, path: string, finalFile: boolean): Promise<void> {
  const suffix = relative(root, path);
  if (!suffix || isAbsolute(suffix) || suffix.startsWith('..')) throw new Error('归档路径超出 Vault。');
  const segments = safeSubdirectory(suffix);
  let cursor = root;
  for (const [index, part] of segments.entries()) {
    cursor = join(cursor, part);
    const item = await lstat(cursor).catch(error => { if (isMissing(error)) return null; throw error; });
    if (!item) continue;
    if (item.isSymbolicLink() || !same(await realpath(cursor), cursor)) throw new Error('归档路径经过符号链接或目录联接。');
    if (index === segments.length - 1 && finalFile ? !item.isFile() || item.nlink > 1 : !item.isDirectory()) {
      throw new Error('归档路径包含不适合写入的文件或目录。');
    }
  }
}

async function existingNames(directory: string) {
  return new Set(await readdir(directory).catch(error => { if (isMissing(error)) return []; throw error; }));
}

function dateOf(session: PalaceBatch) {
  const date = session.createdAt.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('展厅归档日期无效。');
  return date;
}

function imageNames(session: PalaceBatch, existing = new Set<string>(), previous?: ArchiveManifest) {
  const names = new Map<string, string>();
  for (const station of session.stations) {
    if (!station.hudImagePath) continue;
    const owned = previous?.images[station.id];
    const filename = owned ?? resolveUniqueFilename(`${sanitizeFilename(`${station.locusName}_${station.keyword}`)}.jpg`, existing);
    names.set(station.id, filename);
    existing.add(filename);
  }
  return names;
}

function noteName(session: PalaceBatch) { return `${dateOf(session)}_${sanitizeFilename(session.title)}.md`; }

function render(session: PalaceBatch, images: Map<string, string>, settings: VaultConfig) {
  return renderObsidianSessionMarkdown(session, images, settings);
}

export function previewSessionArchive(session: PalaceBatch, settings: VaultConfig) {
  const images = imageNames(session);
  return { noteFilename: noteName(session), imageFilenames: Object.fromEntries(images), markdown: render(session, images, settings) };
}

async function loadImages(session: PalaceBatch, store: PalaceDataStore) {
  return Promise.all(session.stations.map(async station => {
    if (!station.hudImagePath) throw new Error('请先点亮每一站的 HUD 场景，再归档。');
    const path = imageAssetFile(store, station.hudImagePath, 'scenes');
    if (!same(resolve(await realpath(path)), path)) throw new Error('场景资源链接无效。');
    const data = await readFile(path);
    if (!data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) throw new Error('归档场景必须为 JPEG。');
    return { stationId: station.id, data };
  }));
}

export async function buildSessionZipBuffer(session: PalaceBatch, settings: VaultConfig, store: PalaceDataStore): Promise<Buffer> {
  const loaded = await loadImages(session, store);
  const names = imageNames(session);
  const files: Record<string, Uint8Array> = { [noteName(session)]: strToU8(render(session, names, settings)) };
  for (const image of loaded) files[names.get(image.stationId)!] = image.data;
  return Buffer.from(zipSync(files, { level: 0 }));
}

const archiveQueues = new Map<string, Promise<unknown>>();
export async function writeSessionToVault(session: PalaceBatch, settings: VaultConfig, store: PalaceDataStore) {
  const vault = await validateVault(settings);
  if (!/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(session.id)) throw new Error('无效的归档会话 ID。');
  const key = pathKey(vault.root);
  const task = (archiveQueues.get(key) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const loaded = await loadImages(session, store);
    const requestedFolder = sanitizeFilename(session.spaceName);
    if (same(requestedFolder, '18_memory')) throw new Error('18_memory 是受保护的共享记忆目录。');
    const registryPath = store.path('vault-archives.json');
    const registry = await readJson<ArchiveManifest[]>(registryPath, []);
    const previous = registry.find(row => row.sessionId === session.id &&
      dirname(dirname(row.note)) === vault.noteBase &&
      Object.values(row.images).every(path => dirname(path) === vault.imageBase));
    const folder = previous?.folder ?? requestedFolder;
    const noteFolder = join(vault.noteBase, folder);
    await checkSegments(vault.root, noteFolder, false);
    const noteFilename = previous ? basename(previous.note) : resolveUniqueFilename(noteName(session), await existingNames(noteFolder));
    const existing = await existingNames(vault.imageBase);
    const ownedNames = previous && { ...previous, images: Object.fromEntries(Object.entries(previous.images).map(([id, path]) => [id, basename(path)])) };
    for (const filename of Object.values(ownedNames?.images ?? {})) existing.add(filename);
    const names = imageNames(session, existing, ownedNames);
    const note = join(noteFolder, noteFilename);
    const index = join(vault.noteBase, `${folder}_殿堂总览.md`);
    const imageEntries = loaded.map(image => [join(vault.imageBase, names.get(image.stationId)!), image.data] as const);
    const files = [note, index, ...imageEntries.map(([path]) => path)];
    const original = new Map<string, Buffer | null>();
    for (const path of files) {
      await checkSegments(vault.root, path, true);
      original.set(path, await readFile(path).catch(error => { if (isMissing(error)) return null; throw error; }));
    }
    const indexMarkdown = patchSpaceIndexMarkdown(original.get(index)?.toString('utf8') ?? null, session.spaceName, [
      { sessionId: session.id, noteFilename: `${folder}/${noteFilename.slice(0, -3)}`, title: session.title, created: dateOf(session) },
    ]);
    const writes: (readonly [string, string | Buffer])[] = [...imageEntries, [note, render(session, names, settings)], [index, indexMarkdown]];
    const completed: string[] = [];
    try {
      for (const [path, contents] of writes) {
        await checkSegments(vault.root, path, true);
        await atomicWrite(path, contents);
        completed.push(path);
      }
      const manifest = { sessionId: session.id, folder, note,
        images: Object.fromEntries([...names].map(([id, filename]) => [id, join(vault.imageBase, filename)])) };
      await writeJson(registryPath, [...registry.filter(row => row !== previous), manifest]);
    } catch (error) {
      for (const path of completed.reverse()) {
        await checkSegments(vault.root, path, true);
        const prior = original.get(path);
        if (prior) await atomicWrite(path, prior);
        else await rm(path);
      }
      throw error;
    }
    return { vaultNotePath: note, indexPath: index, imagePaths: imageEntries.map(([path]) => path), archivedAt: new Date().toISOString() };
  });
  archiveQueues.set(key, task);
  try { return await task; }
  finally { if (archiveQueues.get(key) === task) archiveQueues.delete(key); }
}

export const obsidianExporter = { previewSessionArchive, writeSessionToVault, buildSessionZipBuffer };
