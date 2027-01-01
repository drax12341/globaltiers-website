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
  headPitch: number;
  chest: [number, number, number];
  arms: [number, number, number, number];
  armYaw: [number, number];
  legs: [number, number];
  legRoll: [number, number];
  item: number;
};
type Frame = [number, Partial<CharacterPose>];
export const CLIP_DURATION = 6;
const neutral = (): CharacterPose => ({
  x: 0,
  y: 0,
  turn: 0,
  lean: 0,
  head: 0,
  headPitch: 0,
  chest: [0, 0, 0],
  arms: [0, 0, -0.045, 0.045],
  armYaw: [0, 0],
  legs: [0, 0],
  legRoll: [0, 0],
  item: 0,
});

// Minecraft's rigid shoulders and hips: readable holds, preparation, action,
// recovery. Every six-second sequence returns to the same grounded rest pose.
const clips: Record<Emote, Frame[]> = {
  wave: [
    [0, {}],
    [0.45, { head: -0.12 }],
    [0.95, { arms: [-0.18, 0, -2.55, 0.045], head: -0.2 }],
    [1.25, { arms: [-0.18, 0, -2.8, 0.045], head: -0.16 }],
    [1.6, { arms: [-0.18, 0, -2.25, 0.045] }],
    [1.95, { arms: [-0.18, 0, -2.8, 0.045], head: -0.15 }],
    [2.3, { arms: [-0.18, 0, -2.25, 0.045] }],
    [2.65, { arms: [-0.18, 0, -2.75, 0.045] }],
    [3.15, { arms: [-0.12, 0, -2.5, 0.045] }],
    [3.9, { head: -0.08 }],
    [6, {}],
  ],
  shuffle: [
    [0, {}],
    [0.35, { chest: [0.04, 0, 0], arms: [-0.3, 0.2, -0.12, 0.1] }],
    [
      0.75,
      {
        x: -0.65,
        turn: -0.12,
        legs: [0.38, -0.16],
        arms: [-0.4, 0.3, -0.12, 0.1],
        legRoll: [-0.045, 0],
      },
    ],
    [1.15, { x: -0.65, legs: [0, 0], arms: [-0.1, -0.1, -0.12, 0.1] }],
    [
      1.55,
      {
        x: 0.65,
        turn: 0.12,
        legs: [-0.16, 0.38],
        arms: [0.3, -0.4, -0.1, 0.12],
        legRoll: [0, 0.045],
      },
    ],
    [1.95, { x: 0.65, legs: [0, 0], arms: [-0.1, -0.1, -0.1, 0.12] }],
    [
      2.35,
      {
        x: -0.65,
        turn: -0.12,
        legs: [0.38, -0.16],
        arms: [-0.4, 0.3, -0.12, 0.1],
      },
    ],
    [2.75, { x: -0.65, legs: [0, 0], arms: [-0.1, -0.1, -0.12, 0.1] }],
    [
      3.15,
      {
        x: 0.65,
        turn: 0.12,
        legs: [-0.16, 0.38],
        arms: [0.3, -0.4, -0.1, 0.12],
      },
    ],
    [3.55, { x: 0.65, legs: [0, 0] }],
    [4.1, {}],
    [6, {}],
  ],
  victory: [
    [0, {}],
    [
      0.55,
      { headPitch: 0.1, arms: [0.18, 0.18, -0.12, 0.12], chest: [0.06, 0, 0] },
    ],
    [1.05, { arms: [-0.25, -0.25, -2.6, 2.6], headPitch: -0.13 }],
    [1.7, { arms: [-0.2, -0.2, -2.6, 2.6], headPitch: -0.1 }],
    [2.05, { y: 1.9, arms: [-0.2, -0.2, -2.7, 2.7], legs: [0.1, -0.1] }],
    [2.45, { arms: [-0.2, -0.2, -2.6, 2.6], chest: [0.05, 0, 0] }],
    [3.1, { arms: [-0.1, -0.1, -2.4, 2.4] }],
    [3.9, {}],
    [6, {}],
  ],
  sidestep: [
    [0, {}],
    [
      0.45,
      { arms: [-0.55, 0.1, -0.2, 0.15], chest: [0, -0.12, 0], head: 0.12 },
    ],
    [
      0.9,
      {
        x: -0.8,
        arms: [-0.65, 0.15, -0.3, 0.12],
        legs: [0.22, -0.1],
        chest: [0, -0.18, 0.035],
      },
    ],
    [
      1.4,
      { x: -0.8, arms: [-0.65, 0.15, -0.3, 0.12], chest: [0, -0.18, 0.035] },
    ],
    [
      1.9,
      {
        x: 0.8,
        arms: [0.15, -0.65, -0.12, 0.3],
        legs: [-0.1, 0.22],
        chest: [0, 0.18, -0.035],
        head: -0.12,
      },
    ],
    [
      2.4,
      { x: 0.8, arms: [0.15, -0.65, -0.12, 0.3], chest: [0, 0.18, -0.035] },
    ],
    [
      2.9,
      {
        x: -0.8,
        arms: [-0.65, 0.15, -0.3, 0.12],
        legs: [0.22, -0.1],
        chest: [0, -0.18, 0.035],
        head: 0.12,
      },
    ],
    [
      3.4,
      { x: -0.8, arms: [-0.65, 0.15, -0.3, 0.12], chest: [0, -0.18, 0.035] },
    ],
    [4.1, {}],
    [6, {}],
  ],
  groove: [
    [0, {}],
    [0.4, { arms: [-1.1, -1.1, -0.2, 0.2], chest: [0.03, 0, 0] }],
    [
      0.85,
      {
        arms: [-0.6, -1.25, -0.16, 0.22],
        chest: [0.04, -0.2, 0],
        head: 0.16,
        legs: [0.14, -0.06],
      },
    ],
    [
      1.3,
      { arms: [-0.6, -1.25, -0.16, 0.22], chest: [0.04, -0.2, 0], head: 0.16 },
    ],
    [
      1.75,
      {
        arms: [-1.25, -0.6, -0.22, 0.16],
        chest: [0.04, 0.2, 0],
        head: -0.16,
        legs: [-0.06, 0.14],
      },
    ],
    [
      2.2,
      { arms: [-1.25, -0.6, -0.22, 0.16], chest: [0.04, 0.2, 0], head: -0.16 },
    ],
    [
      2.65,
      {
        arms: [-0.6, -1.25, -0.16, 0.22],
        chest: [0.04, -0.2, 0],
        head: 0.16,
        legs: [0.14, -0.06],
      },
    ],
    [
      3.1,
      { arms: [-1.25, -0.6, -0.22, 0.16], chest: [0.04, 0.2, 0], head: -0.16 },
    ],
    [4, {}],
    [6, {}],
  ],
  item: [
    [0, {}],
    [
      0.5,
      { arms: [-0.65, 0, -0.12, 0.045], headPitch: 0.12, chest: [0, -0.08, 0] },
    ],
    [
      1.05,
      {
        arms: [0.35, 0, -0.18, 0.045],
        chest: [0.05, -0.13, 0],
        headPitch: 0.08,
      },
    ],
    [1.35, { arms: [-1.5, 0, -0.15, 0.045], headPitch: -0.15 }],
    [1.9, { arms: [-1.35, 0, -0.13, 0.045], headPitch: -0.2 }],
    [2.5, { arms: [-0.9, 0, -0.12, 0.045], headPitch: 0.02 }],
    [
      2.8,
      { arms: [-0.7, 0, -0.12, 0.045], chest: [0.045, 0, 0], headPitch: 0.12 },
    ],
    [3.5, {}],
    [6, {}],
  ],
};
const smooth = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
export function characterSeed(uuid: string) {
  return [...uuid].reduce((v, c) => (v * 31 + c.charCodeAt(0)) >>> 0, 7);
}
export function emoteFor(uuid: string, cycle = 0): Emote {
  return EMOTES[(characterSeed(uuid) + cycle) % EMOTES.length];
}
export function podiumEmote(rank: number, time: number): Emote {
  const sequence: Emote[] = [
    "victory",
    "item",
    "wave",
    "shuffle",
    "groove",
    "sidestep",
  ];
  const offset = rank === 1 ? 0 : rank === 2 ? 1 : 3;
  const index = Math.floor(time / CLIP_DURATION) + offset;
  return sequence[
    ((index % sequence.length) + sequence.length) % sequence.length
  ];
}
export function characterPose(
  time: number,
  emote: Emote,
  energy = 1,
): CharacterPose {
  const t = ((time % CLIP_DURATION) + CLIP_DURATION) % CLIP_DURATION;
  const frames = clips[emote];
  const end = frames.findIndex(([at]) => at > t);
  const left = frames[Math.max(0, end - 1)],
    right = frames[end < 0 ? frames.length - 1 : end];
  const u = smooth(
    Math.max(0, Math.min(1, (t - left[0]) / (right[0] - left[0] || 1))),
  );
  const a = { ...neutral(), ...left[1] },
    b = { ...neutral(), ...right[1] },
    result = neutral();
  for (const key of Object.keys(result) as (keyof CharacterPose)[]) {
    const av = a[key],
      bv = b[key];
    if (Array.isArray(av) && Array.isArray(bv))
      (result[key] as number[]) = av.map((v, i) =>
        energy === 0 ? 0 : (v + (bv[i] - v) * u) * energy,
      );
    else
      (result[key] as number) =
        energy === 0
          ? 0
          : ((av as number) + ((bv as number) - (av as number)) * u) * energy;
  }
  result.item =
    energy > 0 && emote === "item" && t >= 1.35 && t < 2.55
      ? (t - 1.35) / 1.2
      : 0;
  return result;
}
export function blendFactor(delta: number) {
  return 1 - Math.exp(-18 * Math.max(0, Math.min(delta, 0.05)));
}
