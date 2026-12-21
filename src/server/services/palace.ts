import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isCard, parseLibrary } from '../../client/data/storage.js';
import type { KnowledgeCard } from '../../client/domain/types.js';
import { knowledgeCategories, type KnowledgeCategory, type MemoryAnchor, type PalaceBatch, type Space, type Station, type VaultConfig } from '../../shared/types.js';
import { PalaceDataStore, PalaceError, requireRevision, type StateSnapshot } from '../storage/store.js';
import { compositeHudImage, generateDemoBackdrop } from './hudCompositor.js';
import { imageAssetFile, isAssetPath, normalizeUploadedCardArt, normalizeUploadedImage, persistImage, readLocalScene, readSceneSource } from './imageService.js';
import { writeSessionToVault } from './obsidianExporter.js';

function invalid(message: string): never { throw new PalaceError(400, message); }
function missing(message: string): never { throw new PalaceError(404, message); }

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid('请求需要一个 JSON 对象。');
  return value as Record<string, unknown>;
}

function text(value: unknown, label: string, optional = false) {
  if (optional && value === undefined) return '';
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.length > 20_000) invalid(label + '无效。');
  return value.trim();
}

function id(value: unknown, label: string) {
  const result = text(value, label);
  if (!/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(result)) invalid(label + '须使用字母、数字、下划线或短横线。');
  return result;
}

function entries(value: unknown, label: string, max = 100) {
  if (!Array.isArray(value) || value.length > max) invalid(label + '格式无效或条目过多。');
  return value.map(object);
}

const titleKey = (title: string) => title.normalize('NFKC').trim().toLowerCase();

export function getBatch(state: StateSnapshot, batchId: string) {
  return state.palace.batches.find(batch => batch.id === batchId) ?? missing('批次不存在。');
}

function getSpace(state: StateSnapshot, spaceId: string) {
  return state.palace.spaces.find(space => space.id === spaceId) ?? missing('空间不存在。');
}

function toAnchor(batch: PalaceBatch, station: Station, anchoredAt: string): MemoryAnchor {
  const { id, locusId, locusName, order, firstPrincipleFormula, cognateOrExtension,
    visualSummary, hudLine1, hudLine2, commentary, hudImagePath, rawImagePath } = station;
  return { id, spaceId: batch.spaceId, spaceName: batch.spaceName, locusId, locusName, order,
    batchId: batch.id, batchTitle: batch.title, firstPrincipleFormula, cognateOrExtension,
    visualSummary, hudLine1, hudLine2, commentary, hudImagePath, rawImagePath, anchoredAt };
}

function filterAnchors(card: KnowledgeCard, remove: (a: MemoryAnchor) => boolean) {
  const history = (card.anchorHistory ?? []).filter(a => !remove(a));
  const active = card.memoryAnchor;
  card.memoryAnchor = active && !remove(active) ? active : history.shift();
  card.anchorHistory = history.length ? history : undefined;
}

function addAnchor(card: KnowledgeCard, anchor: MemoryAnchor) {
  const anchors = [anchor, card.memoryAnchor, ...(card.anchorHistory ?? [])]
    .filter((a): a is MemoryAnchor => !!a).sort((a, b) => b.anchoredAt.localeCompare(a.anchoredAt));
  const [active, ...history] = anchors;
  card.memoryAnchor = active;
  card.anchorHistory = history.length ? history : undefined;
}

function updateAnchors(state: StateSnapshot, batch: PalaceBatch) {
  for (const card of state.library.cards) {
    const update = (a: MemoryAnchor) => {
      const station = batch.stations.find(s => s.id === a.id && s.cardId === card.id);
      return station && a.batchId === batch.id ? toAnchor(batch, station, a.anchoredAt) : a;
    };
    if (card.memoryAnchor) card.memoryAnchor = update(card.memoryAnchor);
    if (card.anchorHistory) card.anchorHistory = card.anchorHistory.map(update);
  }
}

export function replaceLibrary(store: PalaceDataStore, body: unknown, revision: string | undefined) {
  return store.change(state => {
    requireRevision(revision, state.libraryRevision);
    const previous = new Map(state.library.cards.map(card => [card.id, card]));
    try { state.library = parseLibrary(JSON.stringify(body)); }
    catch { invalid('档案 JSON 无效。'); }
    const cards = new Map(state.library.cards.map(card => [card.id, card]));
    for (const batch of state.palace.batches) {
      for (const station of batch.stations) {
        if (!station.cardId) continue;
        const card = cards.get(station.cardId);
        if (!card) {
          delete station.cardId;
          continue;
        }
        const matches = (a?: MemoryAnchor) => a?.batchId === batch.id && a.id === station.id;
        if (![card.memoryAnchor, ...(card.anchorHistory ?? [])].some(matches)) {
          const prior = previous.get(card.id);
          const anchoredAt = [prior?.memoryAnchor, ...(prior?.anchorHistory ?? [])].find(matches)?.anchoredAt;
          addAnchor(card, toAnchor(batch, station, anchoredAt ?? batch.createdAt));
        }
      }
      updateAnchors(state, batch);
    }
  });
}

function readSpaces(body: unknown, previous: Space[]) {
  const spaces = entries(body, '空间').map(raw => {
    const spaceId = id(raw.id, '空间 ID');
    const old = previous.find(s => s.id === spaceId);
    const loci = entries(raw.loci, '地点桩').map((locus, index) => {
      const locusId = id(locus.id, '地点桩 ID');
      return { id: locusId, name: text(locus.name, '地点桩名称'), order: index + 1,
        description: text(locus.description, '地点桩说明', true),
        referenceImagePath: old?.loci.find(l => l.id === locusId)?.referenceImagePath };
    });
    if (new Set(loci.map(l => l.id)).size !== loci.length) invalid('同一空间的地点桩 ID 必须唯一。');
    return { id: spaceId, name: text(raw.name, '空间名称'), description: text(raw.description, '空间说明', true),
      referenceImagePath: old?.referenceImagePath, loci };
  });
  if (new Set(spaces.map(s => s.id)).size !== spaces.length) invalid('空间 ID 必须唯一。');
  return spaces;
}

export function replaceSpaces(store: PalaceDataStore, body: unknown, revision: string | undefined) {
  return store.change(state => {
    requireRevision(revision, state.palaceRevision);
    const spaces = readSpaces(body, state.palace.spaces);
    for (const batch of state.palace.batches) {
      const space = spaces.find(s => s.id === batch.spaceId);
      if (!space) invalid('空间仍有展厅批次，请先移除相关批次。');
      batch.spaceName = space.name;
      for (const station of batch.stations) {
        const locus = space.loci.find(l => l.id === station.locusId);
        if (!locus) invalid('地点桩仍在展厅路线中，请先移除相关批次。');
        station.locusName = locus.name;
        station.order = locus.order;
      }
      batch.stations.sort((a, b) => a.order - b.order);
      updateAnchors(state, batch);
    }
    state.palace.spaces = spaces;
  });
}

export function uploadPhoto(store: PalaceDataStore, spaceId: string, locusId: string | undefined, file?: Buffer) {
  return store.change(async state => {
    const space = getSpace(state, spaceId);
    const target = locusId
      ? space.loci.find(item => item.id === locusId) ?? missing('地点桩不存在。')
      : space;
    if (!file) invalid('请选择一张参考图。');
    const bytes = await normalizeUploadedImage(file).catch(error => invalid(error.message));
    target.referenceImagePath = await persistImage(store, 'references', bytes);
  });
}

function stationContent(raw: Record<string, unknown>) {
  return {
    firstPrincipleFormula: text(raw.firstPrincipleFormula, '第一性原理公式'),
    cognateOrExtension: text(raw.cognateOrExtension, '拓展线索', true) || undefined,
    visualSummary: text(raw.visualSummary, '核心画面'),
    hudLine1: text(raw.hudLine1, 'HUD 第一行'),
    hudLine2: text(raw.hudLine2, 'HUD 第二行'),
    commentary: text(raw.commentary, '导览讲解'),
  };
}

async function renderScene(store: PalaceDataStore, station: Station, source: string, localBase: string | undefined, written: { folder: 'scenes' | 'cards'; url: string }[]) {
  try {
    if (source) {
      if (isAssetPath(source, 'scenes')) {
        await readLocalScene(store, source);
        station.rawImagePath = source;
      } else {
        if (!localBase) invalid('HTTP 批次只接受已有的本机场景资源地址。');
        const raw = await normalizeUploadedImage(await readSceneSource(resolve(localBase, source)));
        station.rawImagePath = await persistImage(store, 'scenes', raw);
        written.push({ folder: 'scenes', url: station.rawImagePath });
      }
    }
    const raw = station.rawImagePath ? await readLocalScene(store, station.rawImagePath) : await generateDemoBackdrop(station);
    const hud = await compositeHudImage({ rawImageBuffer: raw, hudLine1: station.hudLine1, hudLine2: station.hudLine2 });
    station.hudImagePath = await persistImage(store, 'scenes', hud, true);
    written.push({ folder: 'scenes', url: station.hudImagePath });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code && code !== 'ENOENT') throw error;
    invalid('第 ' + station.order + ' 站无法生成 HUD：' + (error as Error).message);
  }
}

export async function upsertBatch(store: PalaceDataStore, body: unknown, localBase?: string) {
  const written: { folder: 'scenes' | 'cards'; url: string }[] = [];
  let prepared = false;
  try {
    return await store.change(async state => {
      const raw = object(body);
      const batchId = id(raw.id, '批次 ID');
      const old = state.palace.batches.find(b => b.id === batchId);
      const space = getSpace(state, id(raw.spaceId, '空间 ID'));
      const createdAt = old?.createdAt ?? text(raw.createdAt, '批次时间', true);
      if (createdAt && (!/^\d{4}-\d{2}-\d{2}/u.test(createdAt) || !Number.isFinite(Date.parse(createdAt)))) invalid('批次时间无效。');
      const batch: PalaceBatch = { id: batchId, title: text(raw.title, '批次标题'), spaceId: space.id,
        spaceName: space.name, openingNarration: text(raw.openingNarration, '开场导览'),
        stations: [], createdAt: createdAt || new Date().toISOString(), archivedNotePath: old?.archivedNotePath };
      const seenIds = new Set<string>();
      const seenCards = new Set<string>();
      for (const input of entries(raw.stations, '记忆站点')) {
        const locus = space.loci.find(l => l.id === input.locusId);
        if (!locus || locus.order <= (batch.stations.at(-1)?.order ?? 0)) {
          invalid('站点须按空间路线依次排列，每个地点桩只使用一次。');
        }
        const keyword = text(input.keyword, '关键词');
        const requestedId = text(input.cardId, '卡牌 ID', true) || undefined;
        const candidates = state.library.cards.filter(c => titleKey(c.title) === titleKey(keyword));
        let card = state.library.cards.find(c => c.id === requestedId);
        if (!card && candidates.length > 1) invalid('有同名卡牌，请提供准确的 cardId。');
        card ??= candidates[0];
        const category = card?.category;
        const kind = category ? (Object.keys(knowledgeCategories) as KnowledgeCategory[]).find(k => knowledgeCategories[k] === category)! : input.knowledgeType;
        if (typeof kind !== 'string' || !Object.hasOwn(knowledgeCategories, kind)) invalid('知识类型无效。');
        const knowledgeType = kind as KnowledgeCategory;
        const coreMeaning = text(input.coreMeaning ?? card?.meaning, '核心释义');
        if (!card) {
          const overrides = input.card === undefined ? {} : object(input.card);
          card = {
            definition: '', example: '', exampleTranslation: '', memoryTip: '', phonetic: '', partOfSpeech: '',
            rarity: 'common', art: 'portal', tags: [], ...overrides,
            id: requestedId ?? randomUUID(), title: keyword, meaning: coreMeaning, category: knowledgeCategories[knowledgeType],
            source: { type: 'manual' }, createdAt: batch.createdAt, memoryAnchor: undefined, anchorHistory: undefined,
          };
          if (!isCard(card)) invalid('新增卡牌字段无效。');
          state.library.cards.push(card);
          state.library.deletedCardIds = state.library.deletedCardIds?.filter(item => item !== card!.id);
        }
        const stationId = id(input.id ?? locus.id, '站点 ID');
        if (seenIds.has(stationId) || seenCards.has(card.id)) invalid('同一批次的站点 ID 和卡牌须唯一。');
        seenIds.add(stationId);
        seenCards.add(card.id);
        const previous = old?.stations.find(s => s.id === stationId);
        const station: Station = { id: stationId, order: locus.order,
          cardId: card.id, locusId: locus.id, locusName: locus.name, knowledgeType,
          keyword: card.title, coreMeaning, phoneticOrTag: text(input.phoneticOrTag ?? card.phonetic, '音标或标签', true) || undefined,
          ...stationContent(input) };
        const supplied = text(input.rawImagePath, '底图路径', true);
        const source = supplied || previous?.rawImagePath || '';
        if (previous?.hudImagePath && source === (previous.rawImagePath ?? '') &&
            previous.hudLine1 === station.hudLine1 && previous.hudLine2 === station.hudLine2) {
          await readLocalScene(store, previous.hudImagePath);
          station.rawImagePath = previous.rawImagePath;
          station.hudImagePath = previous.hudImagePath;
        } else await renderScene(store, station, source, localBase, written);
        const cardArtSource = text(input.cardArtPath, '异画卡图路径', true);
        if (cardArtSource) {
          let artUrl: string;
          if (isAssetPath(cardArtSource, 'cards')) {
            await readSceneSource(imageAssetFile(store, cardArtSource, 'cards'));
            artUrl = cardArtSource;
          } else {
            if (!localBase) invalid('HTTP 批次只接受已有的本机异画卡图资源地址。');
            const normalizedArt = await normalizeUploadedCardArt(await readSceneSource(resolve(localBase, cardArtSource)));
            artUrl = await persistImage(store, 'cards', normalizedArt);
            written.push({ folder: 'cards', url: artUrl });
          }
          card.customIllustration = {
            src: artUrl,
            alt: text(input.cardArtAlt, '异画描述', true) || station.visualSummary,
            cue: text(input.cardArtCue, '卡面画面联想', true) || station.visualSummary,
            scene: text(input.cardArtScene, '异画词义解释', true) || station.firstPrincipleFormula,
          };
        }
        batch.stations.push(station);
      }
      if (!batch.stations.length) invalid('批次至少需要一个站点。');
      for (const card of state.library.cards) {
        const station = batch.stations.find(s => s.cardId === card.id);
        const previous = [card.memoryAnchor, ...(card.anchorHistory ?? [])].find(a => a?.batchId === batchId);
        filterAnchors(card, a => a.batchId === batchId);
        if (!station) continue;
        const anchoredAt = previous?.id === station.id ? previous.anchoredAt : new Date().toISOString();
        addAnchor(card, toAnchor(batch, station, anchoredAt));
      }
      state.palace.batches = [batch, ...state.palace.batches.filter(b => b.id !== batchId)];
      prepared = true;
    });
  } catch (error) {
    // A committed journal may already reference the images if a disk write failed.
    if (!prepared) await Promise.all(written.map(item => rm(imageAssetFile(store, item.url, item.folder), { force: true })));
    throw error;
  }
}

export function changeAnchor(store: PalaceDataStore, cardId: string, anchorId: string, body: unknown, revision: string | undefined) {
  return store.change(async state => {
    requireRevision(revision, state.libraryRevision);
    const card = state.library.cards.find(item => item.id === cardId);
    const anchor = card?.memoryAnchor;
    if (!card || !anchor || anchor.id !== anchorId) missing('锚点已移动或删除。');
    const batch = state.palace.batches.find(b => b.id === anchor.batchId);
    const station = batch?.stations.find(s => s.id === anchor.id && s.cardId === cardId);
    if (body === undefined) {
      filterAnchors(card, a => a.id === anchor.id && a.batchId === anchor.batchId);
      if (station) delete station.cardId;
      return;
    }
    const fields = stationContent(object(body));
    const edited = { ...anchor, ...fields };
    if (fields.hudLine1 !== anchor.hudLine1 || fields.hudLine2 !== anchor.hudLine2) {
      const raw = anchor.rawImagePath ? await readLocalScene(store, anchor.rawImagePath) : undefined;
      const hud = await compositeHudImage({ rawImageBuffer: raw, hudLine1: fields.hudLine1, hudLine2: fields.hudLine2 });
      edited.hudImagePath = await persistImage(store, 'scenes', hud, true);
    }
    if (station) Object.assign(station, fields, { hudImagePath: edited.hudImagePath });
    card.memoryAnchor = edited;
  });
}

export function deleteBatch(store: PalaceDataStore, batchId: string, clear: boolean, revision: string | undefined) {
  return store.change(state => {
    requireRevision(revision, state.palaceRevision);
    getBatch(state, batchId);
    state.palace.batches = state.palace.batches.filter(b => b.id !== batchId);
    if (clear) for (const card of state.library.cards) filterAnchors(card, a => a.batchId === batchId);
  });
}

export function parseVaultConfig(body: unknown): VaultConfig {
  const raw = object(body);
  const spacedRepetitionTag = text(raw.spacedRepetitionTag, '复习标签', true).replace(/^#/u, '');
  if (spacedRepetitionTag && !/^[\p{L}\p{N}_/-]+$/u.test(spacedRepetitionTag)) invalid('复习标签只允许字母、数字、下划线、短横和斜线。');
  if (typeof raw.spacedRepetitionEnabled !== 'boolean') invalid('复习开关无效。');
  return { vaultPath: text(raw.vaultPath, 'Vault 路径'), notesDir: text(raw.notesDir, '笔记子目录'),
    imagesDir: text(raw.imagesDir, '图片子目录'), spacedRepetitionTag, spacedRepetitionEnabled: raw.spacedRepetitionEnabled };
}

export async function archiveBatch(store: PalaceDataStore, batchId: string, vaultPath?: string) {
  let record: Awaited<ReturnType<typeof writeSessionToVault>> | undefined;
  await store.change(async state => {
    const batch = getBatch(state, batchId);
    const config = vaultPath ? { ...state.vaultConfig, vaultPath } : state.vaultConfig;
    record = await writeSessionToVault(batch, config, store);
    batch.archivedNotePath = record.vaultNotePath;
  });
  return record!;
}
