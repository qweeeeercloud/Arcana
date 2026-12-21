import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadImage } from '@napi-rs/canvas';
import { unzipSync } from 'fflate';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { initialState } from '../src/client/data/seed.js';
import { parseLibrary } from '../src/client/data/storage.js';
import { createApp } from '../src/server/app.js';
import { PalaceDataStore, defaultVaultConfig } from '../src/server/storage/store.js';
import { runPalace } from '../scripts/palace-cli.js';

async function withFixture(test: (context: Awaited<ReturnType<typeof fixture>>) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), 'palace-api-'));
  try { await test(await fixture(root)); }
  finally { await rm(root, { recursive: true, force: true }); }
}

async function fixture(root: string) {
  const dataDir = join(root, 'data');
  const store = new PalaceDataStore(dataDir);
  const api = request(createApp({ dataDir }));
  const space = { id: 'lab', name: '实验室', description: '冷光', loci: [
    { id: 'door', name: '门口', description: '', order: 1 },
    { id: 'table', name: '超净台', description: '', order: 2 },
  ] };
  const snapshot = await store.state();
  await api.put('/api/palace/spaces').set('If-Match', snapshot.palaceRevision).send([space]).expect(200);
  const vaultPath = join(root, 'vault');
  await mkdir(vaultPath);
  const cli = async (...args: string[]) => {
    const lines: string[] = [];
    await runPalace(args, dataDir, line => { lines.push(line); });
    return { stdout: lines.join('\n') };
  };
  return { root, dataDir, vaultPath, api, store, space, cli };
}

const station = { id: 'ephemeral-door', locusId: 'door', keyword: 'ephemeral', firstPrincipleFormula: 'epi + hēmera',
  visualSummary: '花瓣飞散', hudLine1: '1. 门口 | Ephemeral', hudLine2: '短暂 · 花瓣落下',
  commentary: '听。\n花瓣落下。\n回想它在一日内凋零。' };
const batch = { id: 'test-walk', spaceId: 'lab', title: '试走', openingNarration: '先往门口走。', stations: [
  station, { ...station, id: 'new-math', cardId: 'new-math', locusId: 'table', keyword: '向量和', coreMeaning: '向量相加', knowledgeType: 'math' },
] };

describe('ARCANA and Palace', () => {
  it('imports v1, native v2, and early Palace v2 with stars, while validating malformed backups', () => {
    const source = initialState.cards[0];
    expect(parseLibrary(JSON.stringify(initialState))).toEqual({ ...initialState, version: 2 });
    expect(parseLibrary(JSON.stringify({ ...initialState, version: 2 })).cards).toHaveLength(43);
    const old = { version: 2, cards: [{ id: source.id, title: source.title, meaning: '旧释义', category: 'vocab',
      rarity: 'rare', tags: [], createdAt: source.createdAt, favorite: true }], decks: [] };
    const result = parseLibrary(JSON.stringify(old));
    expect(result.favorites).toEqual([source.id]);
    expect(result.cards[0]).toMatchObject({ id: source.id, category: '词语秘典', art: source.art, meaning: '旧释义' });
    expect(() => parseLibrary(JSON.stringify({ ...old, cards: [{ ...old.cards[0], id: '' }] }))).toThrow();
  });

  it('anchors through the CLI, rejects stale writes, and produces sharp HUDs and a vault archive', async () => {
    await withFixture(async ({ api, cli, root, vaultPath, store }) => {
      const before = await store.state();
      const rawPath = join(root, 'raw.jpg');
      expect((await cli('hud', '--output', rawPath, '--line1', '实验室', '--line2', '铭刻测试')).stdout).toContain('1280×720 JPEG');
      const image = await loadImage(await readFile(rawPath));
      expect([image.width, image.height]).toEqual([1280, 720]);
      const file = join(root, 'batch.json');
      await writeFile(file, JSON.stringify({ ...batch, stations: [{ ...station, rawImagePath: 'raw.jpg' }, batch.stations[1]] }));
      expect((await cli('anchor', '--file', file)).stdout).toContain('2 站 · 44 张卡');
      const state = await store.state();
      expect(state.library.cards.find(card => card.id === 'ephemeral')?.memoryAnchor).toMatchObject({ batchId: batch.id, locusId: 'door' });
      expect(state.library.cards.find(card => card.id === 'new-math')).toMatchObject({ category: '数学' });
      await api.put('/api/library').set('If-Match', before.libraryRevision).send(before.library).expect(409);
      await api.put('/api/library').send(before.library).expect(428);
      expect((await cli('status')).stdout).toContain('44 张卡 / 3 个卡组 / 1 个空间 / 1 个批次');
      const hud = state.palace.batches[0].stations[0].hudImagePath!;
      expect((await api.get(hud).expect(200)).headers['content-type']).toBe('image/jpeg');
      const preview = await api.get('/api/archive/test-walk/preview').expect(200);
      expect(preview.body.markdown).toContain('#flashcards/记忆殿堂');
      expect(preview.body.markdown.match(/ :: /g)).toHaveLength(2);
      expect(preview.body.markdown).toMatch(/!\[\[.*\.jpg\]\]\n\n\*\*1\. 门口/u);
      const zip = await api.get('/api/archive/test-walk/zip').expect(200).buffer(true).parse((res, done) => {
        const chunks: Buffer[] = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => done(null, Buffer.concat(chunks)));
      });
      expect(Object.keys(unzipSync(zip.body))).toHaveLength(3);
      await api.put('/api/vault-config').send({ ...defaultVaultConfig, vaultPath, notesDir: '18_memory/禁止' }).expect(400);
      await api.put('/api/vault-config').send({ ...defaultVaultConfig, vaultPath }).expect(200);
      const archived = await api.post('/api/archive/test-walk/vault').expect(200);
      expect((await cli('archive', '--batch', batch.id, '--vault', vaultPath)).stdout).toContain(archived.body.vaultNotePath);
      const markdown = await readFile(archived.body.vaultNotePath, 'utf8');
      expect(markdown).toContain('#flashcards/记忆殿堂');
      expect((await store.state()).palace.batches[0].archivedNotePath).toBe(archived.body.vaultNotePath);
      const restored = await api.put('/api/library').set('If-Match', state.libraryRevision).send(initialState).expect(200);
      expect(restored.body.library.cards).toHaveLength(43);
      expect(restored.body.library.cards.find((item: { id: string }) => item.id === 'ephemeral').memoryAnchor.batchId).toBe(batch.id);
    });
  });

  it('orders loci, updates and removes anchors, and preserves an earlier placement', async () => {
    await withFixture(async ({ api, space, store, cli, root }) => {
      await api.post('/api/palace/batches').send({ ...batch, stations: [...batch.stations].reverse() }).expect(400);
      await api.post('/api/palace/batches').send(batch).expect(200);
      await api.post('/api/palace/batches').send({ ...batch, id: 'second-walk' }).expect(200);
      const state = await store.state();
      const card = state.library.cards.find(item => item.id === 'ephemeral')!;
      expect(card.anchorHistory).toHaveLength(1);
      const anchorPath = '/api/library/ephemeral/anchors/' + station.id;
      const changed = await api.put(anchorPath).set('If-Match', state.libraryRevision)
        .send({ ...card.memoryAnchor, commentary: '新导览。', hudLine2: '修改过的 HUD' }).expect(200);
      expect(changed.body.palace.batches[0].stations[0].commentary).toBe('新导览。');
      expect(changed.body.palace.batches[0].stations[0].hudImagePath).not.toBe(card.memoryAnchor?.hudImagePath);
      const removed = await api.delete(anchorPath).set('If-Match', changed.body.libraryRevision).expect(200);
      expect(removed.body.library.cards.find((item: { id: string }) => item.id === 'ephemeral').memoryAnchor.batchId).toBe(batch.id);
      expect(removed.body.palace.batches[0].stations[0].cardId).toBeUndefined();
      const photo = join(root, 'photo.jpg');
      await cli('hud', '--output', photo, '--line1', '参考图', '--line2', '定位');
      await api.post('/api/palace/spaces/lab/photo').attach('image', photo).expect(200);
      const uploaded = await api.post('/api/palace/spaces/lab/loci/door/photo').attach('image', photo).expect(200);
      expect(uploaded.body.palace.spaces[0].loci[0].referenceImagePath).toMatch(/^\/assets\/references\//u);
      const reordered = await api.put('/api/palace/spaces').set('If-Match', uploaded.body.palaceRevision)
        .send([{ ...space, loci: [...space.loci].reverse() }]).expect(200);
      expect(reordered.body.palace.batches[0].stations.map((s: { locusId: string }) => s.locusId)).toEqual(['table', 'door']);
      const deleted = await api.delete('/api/palace/batches/test-walk?clearAnchors=true')
        .set('If-Match', reordered.body.palaceRevision).expect(200);
      expect(deleted.body.library.cards.find((item: { id: string }) => item.id === 'ephemeral').memoryAnchor).toBeUndefined();
      await api.delete('/api/palace/batches/second-walk').set('If-Match', deleted.body.palaceRevision).expect(200);
      const current = await store.state();
      expect(current.library.cards.find(item => item.id === 'new-math')?.memoryAnchor?.batchId).toBe('second-walk');
      await api.put('/api/palace/spaces').set('If-Match', current.palaceRevision).send([]).expect(200);
    });
  });
});
