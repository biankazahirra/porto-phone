import { describe, expect, it } from "vitest";
import { teardownPose } from "./teardown";

describe("teardownPose", () => {
  it("starts folded with the intro not begun", () => {
    const pose = teardownPose(0);
    expect(pose.intro).toBe(0);
    expect(pose.explode).toBe(0);
    expect(pose.rotation[0]).toBeCloseTo(-1.2, 3);
    expect(pose.position[2]).toBeCloseTo(-1.5, 3);
  });

  it("finishes the explode at p=0.26", () => {
    expect(teardownPose(0.26).explode).toBe(1);
    expect(teardownPose(0.26).intro).toBe(1);
  });

  it("stays exploded beyond the range", () => {
    expect(teardownPose(0.5)).toEqual(teardownPose(1));
  });

  it("shrinks and lifts the device on mobile", () => {
    const mobile = teardownPose(0.3, 0, 0, 0, true);
    expect(mobile.scale).toBeCloseTo(0.65, 3);
    expect(mobile.position[1]).toBeGreaterThan(0.5);
  });
});
