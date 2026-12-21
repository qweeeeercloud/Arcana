import type { KnowledgeCard } from "../domain/types";

export type MatchRound = {
  art: KnowledgeCard[];
  meanings: KnowledgeCard[];
  pick: number | null;
  flash: number | null;
  paired: string[];
  missed: string[];
  moves: number;
};

function shuffle<T>(items: T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const normalized = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]/gu, "");

export function dealMatch(cards: KnowledgeCard[], random = Math.random, count = 4): MatchRound {
  const art: KnowledgeCard[] = [];
  for (const card of shuffle(cards, random)) {
    const title = normalized(card.title);
    const meaning = normalized(card.meaning);
    if (!title || !meaning || art.some(item => item.id === card.id ||
      normalized(item.title) === title || normalized(item.meaning) === meaning)) continue;
    art.push(card);
    if (art.length === count) break;
  }
  const meanings = shuffle(art, random);
  if (art.length > 1 && meanings.every((card, i) => card === art[i])) meanings.reverse();
  return { art, meanings, pick: null, flash: null, paired: [], missed: [], moves: 0 };
}

// Hiding the face keeps the first selection, never its contents, on the board.
export function hideFlash(round: MatchRound): MatchRound {
  return round.flash === null ? round : { ...round, flash: null };
}

export function flipMatch(round: MatchRound, index: number): MatchRound {
  if (round.flash !== null) return round;
  const tiles = [...round.art, ...round.meanings];
  const card = tiles[index];
  if (!card || round.paired.includes(card.id)) return round;
  const first = round.pick;
  if (first === index) return { ...round, pick: null };
  if (first === null || (first < round.art.length) === (index < round.art.length)) {
    return { ...round, pick: index, flash: index };
  }
  const moves = round.moves + 1;
  return card.id === tiles[first].id
    ? { ...round, pick: null, paired: [...round.paired, card.id], moves }
    : { ...round, pick: null, flash: index, moves,
        missed: [...new Set([...round.missed, tiles[first].id, card.id])] };
}

export function bestScore(game: string, score?: number) {
  const key = "arcana.best." + game;
  try {
    const raw = localStorage.getItem(key);
    const stored = Number(raw);
    const best = raw !== null && Number.isSafeInteger(stored) && stored >= 0 ? stored : undefined;
    if (score === undefined || (best !== undefined && best <= score)) return best;
    localStorage.setItem(key, String(score));
  } catch { /* The game also works with storage disabled. */ }
  return score;
}
