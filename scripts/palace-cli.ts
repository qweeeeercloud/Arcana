import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { difficultyLabels } from '../src/client/domain/types.js';
import { compositeHudImage } from '../src/server/services/hudCompositor.js';
import { readSceneSource } from '../src/server/services/imageService.js';
import { archiveBatch, getBatch, upsertBatch } from '../src/server/services/palace.js';
import { atomicWrite } from '../src/server/storage/atomicJson.js';
import { PalaceDataStore } from '../src/server/storage/store.js';

const usage = [
  'npm run palace -- status',
  'npm run palace -- hud [--input <rawImage>] --output <outJpg> --line1 "…" --line2 "…"',
  'npm run palace -- anchor --file <batch.json>',
  'npm run palace -- archive --batch <batchId> [--vault <path>]',
].join('\n');

export async function runPalace(argv: string[], dataDir?: string, print = console.log) {
  const [command, ...args] = argv;
  if (!command || command === '--help') { print(usage); return; }
  const store = new PalaceDataStore(dataDir);
  if (command === 'status') {
    parseArgs({ args });
    const { library, palace } = await store.state();
    const hard = library.cards.filter(card => card.rarity === 'epic' || card.rarity === 'legendary');
    print('ARCANA · ' + library.cards.length + ' 张卡 / ' + library.decks.length + ' 个卡组 / ' +
      palace.spaces.length + ' 个空间 / ' + palace.batches.length + ' 个批次');
    for (const space of palace.spaces) {
      const batches = palace.batches.filter(batch => batch.spaceId === space.id);
      print('\n' + space.name + ' [' + space.id + ']');
      for (const locus of space.loci) {
        const stations = batches.flatMap(batch => batch.stations.filter(station => station.locusId === locus.id)
          .map(station => station.keyword + ' [' + batch.id + (station.cardId ? '/' + station.cardId : '') + ']'));
        for (const card of library.cards) {
          const anchor = card.memoryAnchor;
          if (anchor?.spaceId === space.id && anchor.locusId === locus.id &&
              !batches.some(batch => batch.id === anchor.batchId)) stations.push(card.title + ' [' + card.id + ']');
        }
        print('  ' + locus.order + '. ' + locus.name + ' [' + locus.id + '] · ' + (stations.join('、') || '空'));
      }
    }
    print('\n较难与挑战 · ' + hard.length + ' 张');
    for (const card of hard) print('  ' + card.title + ' [' + card.id + '] · ' + difficultyLabels[card.rarity]);
    return;
  }
  if (command === 'hud') {
    const { values } = parseArgs({ args, options: { input: { type: 'string' }, output: { type: 'string' },
      line1: { type: 'string' }, line2: { type: 'string' } } });
    const { input, output, line1, line2 } = values;
    if (!output || !/\.jpe?g$/iu.test(output) || !line1?.trim() || !line2?.trim()) throw new Error('需要 JPEG 输出路径及两行 HUD 文案。');
    const rawImageBuffer = input ? await readSceneSource(input) : undefined;
    await atomicWrite(resolve(output), await compositeHudImage({ rawImageBuffer, hudLine1: line1, hudLine2: line2 }));
    print('1280×720 JPEG · ' + resolve(output));
    return;
  }
  if (command === 'anchor') {
    const { values } = parseArgs({ args, options: { file: { type: 'string' } } });
    if (!values.file) throw new Error('需要 --file <batch.json>。');
    const file = resolve(values.file);
    const body = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/u, ''));
    const state = await upsertBatch(store, body, dirname(file));
    const batch = getBatch(state, body.id.trim());
    print(batch.title + ' [' + batch.id + '] · ' + batch.stations.length + ' 站 · ' + state.library.cards.length + ' 张卡');
    for (const station of batch.stations) print('  ' + station.locusName + ' · ' + station.keyword + ' · ' + station.hudImagePath);
    return;
  }
  if (command === 'archive') {
    const { values } = parseArgs({ args, options: { batch: { type: 'string' }, vault: { type: 'string' } } });
    if (!values.batch) throw new Error('需要 --batch <batchId>。');
    const result = await archiveBatch(store, values.batch, values.vault);
    print(result.vaultNotePath);
    print(result.imagePaths.length + ' 张 HUD 场景 · ' + result.indexPath);
    return;
  }
  throw new Error('未知命令。\n' + usage);
}

if (import.meta.main) {
  runPalace(process.argv.slice(2), process.env.PALACE_DATA_DIR)
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
