export type CardSfxKind = "touch" | "lift" | "drop";

const SOUND_KEY = "arcana.sound.enabled";
const samples: Record<
  CardSfxKind,
  { src: string; volume: number; duration: number }
> = {
  touch: {
    src: "/sfx/card-contact-drop.wav",
    volume: 0.24,
    duration: 85,
  },
  lift: {
    src: "/sfx/card-shuffle.wav",
    volume: 0.18,
    duration: 300,
  },
  drop: {
    src: "/sfx/card-contact-drop.wav",
    volume: 0.52,
    duration: 180,
  },
};
const players: Partial<Record<CardSfxKind, HTMLAudioElement>> = {};
const stopTimers: Partial<Record<CardSfxKind, number>> = {};
const lastPlayed: Record<CardSfxKind, number> = {
  touch: -Infinity,
  lift: -Infinity,
  drop: -Infinity,
};
const cooldown: Record<CardSfxKind, number> = {
  touch: 35,
  lift: 80,
  drop: 100,
};
let enabled = true;
let tones: AudioContext | undefined;
try {
  enabled = localStorage.getItem(SOUND_KEY) !== "false";
} catch {
  // Playback remains optional even when browser preferences cannot be saved.
}

function getPlayer(kind: CardSfxKind) {
  if (players[kind]) return players[kind];
  try {
    const player = new Audio(samples[kind].src);
    player.preload = "auto";
    players[kind] = player;
    return player;
  } catch {
    return null;
  }
}

for (const kind of Object.keys(samples) as CardSfxKind[]) getPlayer(kind);

export function isCardSfxEnabled() {
  return enabled;
}

export function setCardSfxEnabled(next: boolean) {
  enabled = next;
  if (!next && tones) {
    void tones.close();
    tones = undefined;
  }
  if (!next)
    for (const kind of Object.keys(players) as CardSfxKind[]) {
      const player = players[kind];
      if (!player) continue;
      player.pause();
      player.currentTime = 0;
      window.clearTimeout(stopTimers[kind]);
    }
  try {
    localStorage.setItem(SOUND_KEY, String(next));
  } catch {
    // A failed preference save must not prevent muting this page.
  }
}

// A short square-wave chime, created only on user interaction.
export function playChime(kind: "quest" | "win", melody?: readonly number[]) {
  if (!enabled || !window.AudioContext) return;
  try {
    const ctx = tones ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const notes = kind === "win" ? melody ?? [523, 659, 784, 1047] : [659, 988];
    const start = ctx.currentTime;
    notes.forEach((frequency, i) => {
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = start + i * .085;
      tone.type = "square";
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(.024, at);
      gain.gain.exponentialRampToValueAtTime(.0001, at + .18);
      tone.connect(gain).connect(ctx.destination);
      tone.start(at);
      tone.stop(at + .18);
    });
  } catch { /* Audio may be unavailable in this browser. */ }
}

export function playCardSfx(kind: CardSfxKind) {
  if (!enabled) return;
  const timestamp = performance.now();
  if (timestamp - lastPlayed[kind] < cooldown[kind]) return;
  lastPlayed[kind] = timestamp;

  const player = getPlayer(kind);
  if (!player) return;
  const sample = samples[kind];
  window.clearTimeout(stopTimers[kind]);
  player.pause();
  player.currentTime = 0;
  player.volume = sample.volume;
  void player.play().catch(() => {});
  stopTimers[kind] = window.setTimeout(() => {
    player.pause();
    player.currentTime = 0;
  }, sample.duration);
}
