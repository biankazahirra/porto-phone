import { describe, expect, it } from "vitest";
import { CHAPTERS, CLOSING_COPY, CV_META } from "./cv";

describe("chapters", () => {
  it("has six chapters in PRD order", () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      "profile",
      "skills",
      "experience",
      "education",
      "projects",
      "contact",
    ]);
  });

  it("gives every chapter a component, accent, caption, why, and items", () => {
    for (const chapter of CHAPTERS) {
      expect(chapter.component.length).toBeGreaterThan(0);
      expect(chapter.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(chapter.caption.length).toBeGreaterThan(0);
      expect(chapter.why.startsWith("// why")).toBe(true);
      expect(chapter.items.length).toBeGreaterThan(0);
    }
  });

  it("uses six distinct accents", () => {
    expect(new Set(CHAPTERS.map((c) => c.accent)).size).toBe(6);
  });

  it("has meta fields", () => {
    for (const value of Object.values(CV_META)) {
      expect(value.length).toBeGreaterThan(0);
    }
  });

  it("keeps closing copy and statuses in the CV data", () => {
    expect(CLOSING_COPY.headline).toContain("Thank you for taking me apart.");
    expect(CLOSING_COPY.statuses).toEqual(["Assembling...", "Testing...", "Shipping ✓"]);
    expect(CLOSING_COPY.screenStatus).toContain("all systems operational");
  });
});
