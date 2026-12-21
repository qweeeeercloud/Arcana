import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { compositeHudImage } from '../src/server/services/hudCompositor.js';
import { buildSessionZipBuffer, previewSessionArchive, validateVault, writeSessionToVault } from '../src/server/services/obsidianExporter.js';
import { defaultVaultConfig, PalaceDataStore } from '../src/server/storage/store.js';
import type { PalaceBatch } from '../src/shared/types.js';

async function withFixture(task: (fixture: Awaited<ReturnType<typeof makeFixture>>) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), 'palace-vault-'));
  try { await task(await makeFixture(root)); }
  finally { await rm(root, { recursive: true, force: true }); }
}

async function makeFixture(root: string) {
  const settings = { ...defaultVaultConfig, vaultPath: join(root, 'vault') };
  const store = new PalaceDataStore(join(root, 'data'));
  await mkdir(settings.vaultPath);
  await mkdir(store.path('assets', 'scenes'), { recursive: true });
  const filename = '4e6c133b-2a98-4086-8857-5776e0a1dc3c-hud.jpg';
  const bytes = await compositeHudImage({ hudLine1: '1. 超净台 | α', hudLine2: 'α → 光 · 截面' });
  await writeFile(store.path('assets', 'scenes', filename), bytes);
  const session: PalaceBatch = {
    id: 'session-a', title: '夜:访/实验室', spaceId: 'lab', spaceName: '实验室',
    openingNarration: '灯已经亮了。', createdAt: '2026-12-11T00:00:00.000Z',
    stations: [{ id: 'station-a', locusId: 'l1', locusName: '超/净台', order: 1, knowledgeType: 'math', keyword: 'α?',
      coreMeaning: '角度', firstPrincipleFormula: 'α → 光', visualSummary: '一束光经过切面',
      hudLine1: '1. 超净台 | α', hudLine2: 'α → 光 · 截面', commentary: '看光。\n看切面。\n再回想角度。',
      hudImagePath: `/assets/scenes/${filename}` }],
  };
  return { root, settings, session, store, bytes };
}

describe('Obsidian archive', () => {
  it('rejects traversal, protected subdirectories, and junctions into the protected tree', async () => {
    await withFixture(async ({ settings, session, store }) => {
      await expect(validateVault({ ...settings, notesDir: '12_learning/../escape' })).rejects.toThrow('..');
      await expect(validateVault({ ...settings, imagesDir: '90_assets/18_MEMORY' })).rejects.toThrow('18_memory');
      await expect(writeSessionToVault({ ...session, spaceName: '18_memory' }, settings, store)).rejects.toThrow('18_memory');
      const protectedDir = join(settings.vaultPath, '18_memory');
      await mkdir(protectedDir);
      await symlink(protectedDir, join(settings.vaultPath, 'notes-link'), process.platform === 'win32' ? 'junction' : 'dir');
      await expect(validateVault({ ...settings, notesDir: 'notes-link/notes' })).rejects.toThrow(/链接|联接/);
    });
  });

  it('reuses same-session filenames, disambiguates others, and patches only the fenced index', async () => {
    await withFixture(async ({ settings, session, store, bytes }) => {
      const first = await writeSessionToVault(session, settings, store);
      const existing = await readFile(first.indexPath, 'utf8');
      await writeFile(first.indexPath, `我的手写开头\n${existing}我的手写结尾\n`);
      const second = await writeSessionToVault({ ...session, id: 'session-b' }, settings, store);
      const repeat = await writeSessionToVault({ ...session, title: '新的标题' }, settings, store);
      expect(repeat.vaultNotePath).toBe(first.vaultNotePath);
      expect(repeat.imagePaths).toEqual(first.imagePaths);
      expect(basename(second.vaultNotePath)).toBe('2026-12-11_夜_访_实验室-2.md');
      expect(basename(second.imagePaths[0])).toBe('超_净台_α_-2.jpg');
      expect(await readFile(second.vaultNotePath, 'utf8')).toContain(`![[${basename(second.imagePaths[0])}]]`);
      expect((await readFile(first.imagePaths[0])).equals(bytes)).toBe(true);
      const index = await readFile(first.indexPath, 'utf8');
      expect(index.startsWith('我的手写开头\n')).toBe(true);
      expect(index.endsWith('我的手写结尾\n')).toBe(true);
      expect(index.match(/session:session-a/g)).toHaveLength(1);
      expect(index).toContain('session:session-b');
      expect(index).toContain('|新的标题]]');
    });
  });

  it('puts a Markdown document and matching JPEG in the ZIP', async () => {
    await withFixture(async ({ session, settings, store, bytes }) => {
      const zip = unzipSync(await buildSessionZipBuffer(session, settings, store));
      const preview = previewSessionArchive(session, settings);
      const jpg = preview.imageFilenames['station-a'];
      expect(Object.keys(zip)).toHaveLength(2);
      expect(strFromU8(zip[preview.noteFilename])).toBe(preview.markdown);
      expect(preview.markdown).toContain(`![[${jpg}]]`);
      expect(Buffer.from(zip[jpg]).equals(bytes)).toBe(true);
    });
  });
});
