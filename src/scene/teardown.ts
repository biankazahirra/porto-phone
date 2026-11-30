export type TeardownPose = {
  rotation: [number, number, number];
  position: [number, number, number];
  explode: number;
  intro: number;
  scale: number;
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const ease = (v: number) =>
  v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;

export function teardownPose(
  p: number,
  mx = 0,
  my = 0,
  t = 0,
  mobile = false,
): TeardownPose {
  const intro = ease(clamp01(p / 0.1));
  const explode = ease(clamp01((p - 0.1) / 0.16));

  return {
    rotation: [
      -1.2 * (1 - intro) + 0.15 * explode - my * 0.08,
      2.6 * (1 - intro) - 0.75 * explode + mx * 0.2 + Math.sin(t * 0.5) * 0.04,
      0.3 * (1 - intro),
    ],
    position: [
      0,
      -0.8 * (1 - intro) + (mobile ? 0.95 * explode : 0) + Math.sin(t) * 0.03,
      -1.5 * (1 - intro),
    ],
    explode,
    intro,
    scale: mobile ? 1 - 0.35 * explode : 1,
  };
}
