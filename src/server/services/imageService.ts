import { randomUUID } from 'node:crypto';
import { lstat, readFile, realpath } from 'node:fs/promises';
import { resolve } from 'node:path';
import { atomicWrite } from '../storage/atomicJson.js';
import type { PalaceDataStore } from '../storage/store.js';
import { normalizeCardArtImage, normalizeSceneImage } from './hudCompositor.js';

export const maxImageSize = 10 * 1024 * 1024;
type Folder = 'scenes' | 'references' | 'cards';

export function isAssetPath(url: unknown, folder: Folder) {
  return typeof url === 'string' && /^\/assets\/(scenes|references|cards)\/([a-f0-9-]{36}(?:-hud)?\.jpg)$/u.exec(url)?.[1] === folder;
}

export function imageAssetFile(store: PalaceDataStore, url: string, folder: Folder) {
  if (!isAssetPath(url, folder)) throw new Error('图片路径不在殿堂资源目录内。');
  return store.path('assets', folder, url.split('/').at(-1)!);
}

export async function readSceneSource(path: string) {
  const file = await lstat(path);
  if (!file.isFile() || file.size > maxImageSize) throw new Error('图片必须是 10 MB 以内的本地文件。');
  return readFile(path);
}

export async function readLocalScene(store: PalaceDataStore, url: string) {
  const path = imageAssetFile(store, url, 'scenes');
  if (resolve(await realpath(path)).toLowerCase() !== path.toLowerCase()) throw new Error('场景资源链接无效。');
  return readSceneSource(path);
}

export async function persistImage(store: PalaceDataStore, folder: Folder, bytes: Buffer, hud = false) {
  const url = '/assets/' + folder + '/' + randomUUID() + (hud ? '-hud' : '') + '.jpg';
  await atomicWrite(imageAssetFile(store, url, folder), bytes);
  return url;
}

function assertRasterImage(bytes: Buffer) {
  const raster = bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')) ||
    bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ||
    (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP');
  if (!raster || bytes.length > maxImageSize) throw new Error('请上传不超过 10 MB 的 JPEG、PNG 或 WebP 图片。');
}

export async function normalizeUploadedImage(bytes: Buffer) {
  assertRasterImage(bytes);
  try { return await normalizeSceneImage(bytes); }
  catch { throw new Error('无法读取该图片，请重新导出后再试。'); }
}

export async function normalizeUploadedCardArt(bytes: Buffer) {
  assertRasterImage(bytes);
  try { return await normalizeCardArtImage(bytes); }
  catch { throw new Error('无法读取该异画卡图，请重新导出后再试。'); }
}
