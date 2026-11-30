import { describe, expect, it } from "vitest";
import { wakePose } from "./wake";

describe("wakePose", () => {
  it("starts face down and low at p=0", () => {
    const pose = wakePose(0);
    expect(pose.rotation[0]).toBeCloseTo(-1.25, 2);
    expect(pose.rotation[1]).toBeCloseTo(Math.PI + 0.6, 2);
    expect(pose.position[1]).toBeCloseTo(-0.9, 2);
  });

  it("is upright and centered once p reaches 0.12", () => {
    const pose = wakePose(0.12);
    expect(pose.rotation[0]).toBeCloseTo(0, 3);
    expect(pose.rotation[1]).toBeCloseTo(0, 3);
    expect(pose.position[1]).toBeCloseTo(0, 3);
  });

  it("stays upright beyond the wake range", () => {
    expect(wakePose(0.6)).toEqual(wakePose(1));
  });
});
