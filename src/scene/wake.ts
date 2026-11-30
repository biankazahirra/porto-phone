export type Pose = {
  rotation: [number, number, number];
  position: [number, number, number];
};

const WAKE_END = 0.12;
const START_ROT: [number, number, number] = [-1.25, Math.PI + 0.6, 0.35];
const START_POS: [number, number, number] = [0, -0.9, -1.2];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const easeInOutQuad = (v: number) =>
  v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;

export function wakePose(p: number, mx = 0, my = 0, t = 0): Pose {
  const e = easeInOutQuad(clamp01(p / WAKE_END));
  const a = 1 - e;
  return {
    rotation: [
      START_ROT[0] * a - my * 0.12 * e,
      START_ROT[1] * a + mx * 0.3 * e,
      START_ROT[2] * a,
    ],
    position: [0, START_POS[1] * a + Math.sin(t) * 0.05 * e, START_POS[2] * a],
  };
}
