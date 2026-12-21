import type { Station } from './types.js';

export function maskKeyword(text: string, keyword: string): string {
  const normalized = keyword.normalize('NFKC').trim();
  if (!normalized) return text;
  const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/gu, '\\s+');
  return text.normalize('NFKC').replace(new RegExp(escaped, 'giu'), '***');
}

export function buildSpoilerFreeClue(station: Station): string {
  return maskKeyword(station.visualSummary, station.keyword);
}
