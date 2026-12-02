import { describe, expect, it } from "vitest";
import { CHAPTERS, CV_META } from "./cv";
import { specLine } from "./labels";

const items = (id: (typeof CHAPTERS)[number]["id"]) =>
  CHAPTERS.find((c) => c.id === id)!.items;

describe("specLine", () => {
  it("derives the skill count from the data", () => {
    const skillCount = items("skills")
      .filter((item) => item.kind === "skillGroup")
      .reduce((count, group) => count + group.skills.length, 0);
    expect(specLine("skills").title).toBe(`SoC · ${skillCount} CORES`);
  });

  it("derives the project count from the data", () => {
    const projects = items("projects").filter((i) => i.kind === "project");
    expect(specLine("projects").title).toBe(`DISPLAY · ${projects.length} PROJECTS`);
  });

  it("counts experience cycles for the battery", () => {
    expect(specLine("experience")).toEqual({
      title: "BATTERY · 4 CYCLES",
      detail: "PT Krakatau Sarana Properti · Himakom",
      detailShort: "PT Krakatau Sarana Properti · Himakom",
    });
  });

  it("names the profile from meta", () => {
    expect(specLine("profile").detail).toBe(`${CV_META.name} · ${CV_META.location}`);
  });

  it("derives study details for storage", () => {
    expect(specLine("education").detail).toBe("93 credits completed · GPA 3.51/4.00");
  });

  it("returns a non-empty line for every chapter", () => {
    for (const chapter of CHAPTERS) {
      const line = specLine(chapter.id);
      expect(line.title.length).toBeGreaterThan(0);
      expect(line.detail.length).toBeGreaterThan(0);
      expect(line.detailShort.length).toBeLessThanOrEqual(40);
    }
  });
});
