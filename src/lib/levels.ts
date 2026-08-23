export type Level = {
  id: string;
  name: string;
  hindi: string;
  min: number;
  emoji: string;
  /** Text + ring colours, kept as raw hex so badges work in both themes. */
  tint: string;
};

/** score = approved submissions x 10 + upvotes received */
export const LEVELS: Level[] = [
  { id: "rookie",  name: "Rookie",         hindi: "नया",         min: 0,   emoji: "🌱", tint: "#12B886" },
  { id: "jugaadu", name: "Jugaadu",        hindi: "जुगाड़ू",     min: 30,  emoji: "🔧", tint: "#FF7A18" },
  { id: "master",  name: "Master Jugaadu", hindi: "उस्ताद",      min: 150, emoji: "⚡", tint: "#E0218A" },
  { id: "legend",  name: "Legend",         hindi: "लेजेंड",      min: 500, emoji: "👑", tint: "#7B2FF7" },
];

export function scoreOf(approvedCount: number, upvotesReceived: number): number {
  return approvedCount * 10 + upvotesReceived;
}

export function levelOf(score: number): Level {
  let current = LEVELS[0];
  for (const level of LEVELS) if (score >= level.min) current = level;
  return current;
}

export function nextLevel(score: number): { level: Level; remaining: number } | null {
  const upcoming = LEVELS.find((l) => l.min > score);
  return upcoming ? { level: upcoming, remaining: upcoming.min - score } : null;
}
