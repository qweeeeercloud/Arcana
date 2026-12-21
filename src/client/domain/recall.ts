import { maskKeyword } from "../../shared/quizSanitizer";
import type { Station } from "../../shared/types";

export const recallOrders = ["正序", "倒序", "随机"] as const;
type Order = (typeof recallOrders)[number];

export function startRound(stations: Station[], order: Order = "正序") {
  const route = [...stations].sort((a, b) => a.order - b.order);
  if (order === "倒序") route.reverse();
  if (order === "随机") {
    for (let i = route.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [route[i], route[j]] = [route[j], route[i]];
    }
  }
  return { route, order, cursor: 0, missed: [] as Station[], revealed: false };
}

export function grade(round: ReturnType<typeof startRound>, remembered: boolean) {
  const current = round.route[round.cursor];
  if (!current || !round.revealed) return round;
  return {
    ...round,
    cursor: round.cursor + 1,
    missed: remembered ? round.missed : [...round.missed, current],
    revealed: false,
  };
}

export function recallClue(space: string, station: Station) {
  const answers = [station.keyword, ...station.coreMeaning.split(/[；;·]/u)];
  const mask = (text: string) => answers.reduce(maskKeyword, text);
  const path = station.rawImagePath;
  return {
    location: mask(space + " · " + station.locusName),
    scene: mask(station.visualSummary),
    // An imported raw path may itself refer to a previously rendered HUD.
    image: path && path !== station.hudImagePath && /^\/assets\/scenes\/[a-f0-9-]{36}\.jpg$/u.test(path)
      ? path : undefined,
  };
}
