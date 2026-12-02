export const S0 = 0.26;
export const SG = 0.12;
export const CHAPTER_COUNT = 6;

export const chapterPivot = (index: number) => S0 + index * SG + SG / 2;

export const chapterAt = (p: number) =>
  p < S0 ? -1 : Math.min(CHAPTER_COUNT - 1, Math.floor((p - S0) / SG));

export function stepTarget(p: number, direction: 1 | -1): number {
  const index = chapterAt(p);
  if (index < 0) return direction > 0 ? chapterPivot(0) : 0;

  const pivot = chapterPivot(index);
  if (direction > 0 && p < pivot) return pivot;

  const next = index + direction;
  if (next < 0) return 0;
  return chapterPivot(Math.min(next, CHAPTER_COUNT - 1));
}
