export const EMOTES = [
  "shuffle",
  "wave",
  "victory",
  "sidestep",
  "groove",
  "item",
] as const;
export type Emote = (typeof EMOTES)[number];
export type CharacterPose = {
  x: number;
  y: number;
  turn: number;
  lean: number;
  head: number;
  arms: [number, number, number, number];
  legs: [number, number];
  item: number;
};
export function characterSeed(uuid: string) {
  return [...uuid].reduce((v, c) => (v * 31 + c.charCodeAt(0)) >>> 0, 7);
}
export function emoteFor(uuid: string, cycle = 0): Emote {
  return EMOTES[(characterSeed(uuid) + cycle) % EMOTES.length];
}
export function characterPose(
  time: number,
  emote: Emote,
  energy = 1,
): CharacterPose {
  const beat = Math.sin(time * 4.2),
    half = Math.sin(time * 2.1),
    sway = Math.sin(time * 2.8);
  const p: CharacterPose = {
    x: 0,
    y: Math.sin(time * 2) * 0.18,
    turn: 0,
    lean: 0,
    head: Math.sin(time * 1.4) * 0.1,
    arms: [0.05, -0.05, 0.06, -0.06],
    legs: [0, 0],
    item: 0,
  };
  if (emote === "shuffle") {
    p.x = half * 1.2;
    p.y += Math.abs(beat) * 1.1;
    p.turn = half * 0.28;
    p.arms = [beat * 0.65, -beat * 0.65, 0.25, -0.25];
    p.legs = [beat * 0.55, -beat * 0.55];
  }
  if (emote === "wave") {
    p.arms = [0, -0.2 + half * 0.25, 0.08, -2.35 + beat * 0.35];
    p.head = half * 0.14;
    p.turn = sway * 0.15;
    p.lean = half * 0.05;
  }
  if (emote === "victory") {
    p.y += Math.max(0, half) * 3;
    p.arms = [-0.25, -0.25, 2.4 + beat * 0.2, -2.4 - beat * 0.2];
    p.legs = [0.1 + beat * 0.15, -0.1 - beat * 0.15];
    p.turn = half * 0.18;
  }
  if (emote === "sidestep") {
    p.x = half * 2;
    p.lean = half * 0.13;
    p.arms = [-beat * 0.75, beat * 0.75, 0.3, -0.3];
    p.legs = [beat * 0.7, -beat * 0.7];
    p.turn = half * 0.3;
  }
  if (emote === "groove") {
    p.y += Math.abs(beat) * 0.7;
    p.lean = half * 0.12;
    p.arms = [
      -0.9 + half * 0.6,
      -0.9 - half * 0.6,
      0.7 + beat * 0.2,
      -0.7 + beat * 0.2,
    ];
    p.legs = [beat * 0.3, -beat * 0.3];
    p.head = -half * 0.22;
  }
  if (emote === "item") {
    p.arms = [-0.9 + half * 0.8, 0.15, 0.12, -0.15];
    p.turn = half * 0.22;
    p.item = Math.max(0, Math.sin(time * 2.1 - 0.5));
    p.legs = [beat * 0.12, -beat * 0.12];
  }
  p.x *= energy;
  p.y *= energy;
  p.turn *= energy;
  p.lean *= energy;
  p.head *= energy;
  p.arms = p.arms.map((v) => v * energy) as CharacterPose["arms"];
  p.legs = p.legs.map((v) => v * energy) as CharacterPose["legs"];
  p.item *= energy;
  return p;
}
export function blendFactor(delta: number) {
  return 1 - Math.exp(-14 * Math.max(0, Math.min(delta, 0.05)));
}
