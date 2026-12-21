export const firstLength = 3;
export const lastLength = 8;

export interface EchoRound {
  phase: "ready" | "watch" | "recall" | "miss" | "passed" | "won";
  trail: number[];
  size: number;
  cursor: number;
  wrong?: number;
}

export function newEcho(random = Math.random): EchoRound {
  const trail = [Math.floor(random() * 4)];
  // Avoid consecutive duplicates so every flash moves to a distinct place.
  while (trail.length < lastLength) {
    trail.push((trail[trail.length - 1] + 1 + Math.floor(random() * 3)) % 4);
  }
  return { phase: "ready", trail, size: firstLength, cursor: 0 };
}

export function watchEcho(round: EchoRound): EchoRound {
  if (round.phase === "won" || round.phase === "watch") return round;
  const size = round.phase === "passed" ? round.size + 1 : round.size;
  return { phase: "watch", trail: round.trail, size, cursor: 0 };
}

export function advanceEcho(round: EchoRound): EchoRound {
  if (round.phase !== "watch") return round;
  return round.cursor + 1 < round.size
    ? { ...round, cursor: round.cursor + 1 }
    : { ...round, phase: "recall", cursor: 0 };
}

export function chooseEcho(round: EchoRound, place: number): EchoRound {
  if (round.phase !== "recall" || !Number.isInteger(place) || place < 0 || place > 3) return round;
  if (place !== round.trail[round.cursor]) return { ...round, phase: "miss", wrong: place };
  const cursor = round.cursor + 1;
  const phase = cursor < round.size ? "recall" : round.size === lastLength ? "won" : "passed";
  return { ...round, phase, cursor };
}
