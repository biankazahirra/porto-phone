import { describe, expect, it } from "vitest";
import { chapterAt, chapterPivot, stepTarget } from "./paging";

describe("chapterPivot", () => {
  it("lands in the middle of every chapter window", () => {
    expect(chapterPivot(0)).toBeCloseTo(0.32);
    expect(chapterPivot(5)).toBeCloseTo(0.92);
  });
});

describe("chapterAt", () => {
  it("returns -1 during the intro", () => {
    expect(chapterAt(0)).toBe(-1);
    expect(chapterAt(0.259)).toBe(-1);
  });

  it("maps scroll progress to the six chapters", () => {
    expect(chapterAt(0.26)).toBe(0);
    expect(chapterAt(0.38)).toBe(1);
    expect(chapterAt(0.99)).toBe(5);
  });
});

describe("stepTarget", () => {
  it("moves one chapter per gesture", () => {
    expect(stepTarget(0.32, 1)).toBeCloseTo(0.44);
    expect(stepTarget(0.44, 1)).toBeCloseTo(0.56);
    expect(stepTarget(0.56, -1)).toBeCloseTo(0.44);
  });

  it("starts the story from the intro and returns to it", () => {
    expect(stepTarget(0, 1)).toBeCloseTo(0.32);
    expect(stepTarget(0.1, 1)).toBeCloseTo(0.32);
    expect(stepTarget(0.32, -1)).toBe(0);
  });

  it("finishes entering a chapter before moving past it", () => {
    expect(stepTarget(0.26, 1)).toBeCloseTo(0.32);
    expect(stepTarget(0.29, 1)).toBeCloseTo(0.32);
    expect(stepTarget(0.39, 1)).toBeCloseTo(0.44);
  });

  it("stops at both ends", () => {
    expect(stepTarget(0.92, 1)).toBeCloseTo(0.92);
    expect(stepTarget(0, -1)).toBe(0);
  });
});
