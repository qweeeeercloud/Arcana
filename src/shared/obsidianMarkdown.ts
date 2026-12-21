import { knowledgeCategories } from './types.js';
import { buildSpoilerFreeClue, maskKeyword } from './quizSanitizer.js';
import type { PalaceBatch } from './types.js';

export interface ObsidianRenderOptions { spacedRepetitionTag?: string; spacedRepetitionEnabled?: boolean }
export interface SpaceIndexEntry { sessionId?: string; title: string; noteFilename: string; created: string }

export const INDEX_BEGIN = '<!-- MR-M:BEGIN -->';
export const INDEX_END = '<!-- MR-M:END -->';
const inline = (text: string) => text.replace(/[\r\n]+/g, ' ').trim();
const table = (text: string) => inline(text).replaceAll('|', '\\|');

export function renderObsidianSessionMarkdown(
  session: PalaceBatch, imageFilenames: Map<string, string>, options: ObsidianRenderOptions = {},
): string {
  const srTag = options.spacedRepetitionTag ?? 'flashcards/记忆殿堂';
  const tags = ['记忆殿堂', session.spaceName, ...session.stations.map(station => knowledgeCategories[station.knowledgeType])];
  if (options.spacedRepetitionEnabled !== false && srTag) tags.push(srTag);
  const route = session.stations.map(station => station.locusName);
  return [
    '---', `tags: ${JSON.stringify([...new Set(tags)])}`, `created: ${session.createdAt.slice(0, 10)}`,
    `space: ${JSON.stringify(session.spaceName)}`, `route: ${JSON.stringify(route)}`, '---', '',
    `# ${inline(session.title)}`, '', session.openingNarration, '',
    session.stations.map(station => `${['①', '②', '③', '④', '⑤'][station.order - 1] ?? station.order} ${station.locusName}`).join(' → '), '',
    '| 编号 | 地点桩 | 关键词 | 第一性原理公式 | 核心画面 |', '| --- | --- | --- | --- | --- |',
    ...session.stations.map(s => `| ${s.order} | ${table(s.locusName)} | ${table(s.keyword)} | ${table(s.firstPrincipleFormula)} | ${table(s.visualSummary)} |`),
    ...session.stations.flatMap(s => [
      '', '---', '', ...(imageFilenames.has(s.id) ? [`![[${imageFilenames.get(s.id)}]]`, ''] : []),
      `**${s.order}. ${inline(s.locusName)} · ${inline(s.keyword)}${s.phoneticOrTag ? ` ${inline(s.phoneticOrTag)}` : ''}（${inline(s.coreMeaning)}）**`,
      s.commentary.split(/\r?\n/u).join('  \n'),
    ]),
    '', '## 怀表回想卡', '',
    ...(options.spacedRepetitionEnabled !== false && srTag ? [`#${srTag}`, ''] : []),
    ...session.stations.map(s => `${s.order}. 在${inline(maskKeyword(s.locusName, s.keyword))}，${inline(buildSpoilerFreeClue(s))}让你想到哪个概念？ :: ${inline(s.keyword)}（${inline(s.coreMeaning)}）`),
    '',
  ].join('\n');
}

export function patchSpaceIndexMarkdown(existingContent: string | null, spaceName: string, entries: SpaceIndexEntry[]): string {
  const existing = existingContent ?? `# ${inline(spaceName)} · 殿堂总览\n`;
  const start = existing.indexOf(INDEX_BEGIN);
  const end = existing.indexOf(INDEX_END);
  if (start < 0 && end < 0) {
    return `${existing}${existing.endsWith('\n') ? '\n' : '\n\n'}${INDEX_BEGIN}\n${formatEntries(entries)}${INDEX_END}\n`;
  }
  if (start < 0 || end < start || existing.indexOf(INDEX_BEGIN, start + INDEX_BEGIN.length) >= 0 ||
      existing.indexOf(INDEX_END, end + INDEX_END.length) >= 0) throw new Error('空间总览的 M 先生围栏不完整。');
  const previous = existing.slice(start + INDEX_BEGIN.length, end).split(/\r?\n/u).filter(Boolean);
  const kept = previous.filter(line => !entries.some(entry => entry.sessionId
    ? line.includes(`<!-- session:${entry.sessionId} -->`) || line.includes(`[[${entry.noteFilename}|`)
    : line.includes(`[[${entry.noteFilename}|`)));
  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  const managed = [formatEntries(entries).trimEnd(), ...kept].filter(Boolean).join('\n').replaceAll('\n', eol);
  return `${existing.slice(0, start + INDEX_BEGIN.length)}${eol}${managed}${managed ? eol : ''}${existing.slice(end)}`;
}

function formatEntries(entries: SpaceIndexEntry[]): string {
  return entries.map(e => `- ${e.created} [[${e.noteFilename}|${inline(e.title).replace(/[|\[\]<>]/g, '')}]]${e.sessionId ? ` <!-- session:${e.sessionId} -->` : ''}\n`).join('');
}
