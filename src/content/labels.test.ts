import { describe, expect, it } from "vitest";
import { CHAPTERS, CV_META } from "./cv";
import { specLine } from "./labels";

const items = (id: (typeof CHAPTERS)[number]["id"]) =>
  CHAPTERS.find((c) => c.id === id)!.items;

describe("specLine", () => {
  it("derives the skill count from the data", () => {
    const skills = items("skills").filter((i) => i.kind === "skill");
    expect(specLine("skills").title).toBe(`SoC · ${skills.length} CORES`);
  });

  it("derives the project count from the data", () => {
    const projects = items("projects").filter((i) => i.kind === "project");
    expect(specLine("projects").title).toBe(`DISPLAY · ${projects.length} PROJECTS`);
  });

  it("counts roles and internships for the battery", () => {
    expect(specLine("experience")).toEqual({
      title: "BATTERY · 2 CYCLES",
      detail: "1 role + 1 internship",
    });
  });

  it("names the profile from meta", () => {
    expect(specLine("profile").detail).toBe(`${CV_META.name} · ${CV_META.location}`);
  });

  it("derives the certificate count for storage", () => {
    expect(specLine("education").detail).toBe(`GPA ${CV_META.gpa} · 3 certificates`);
  });

  it("returns a non-empty line for every chapter", () => {
    for (const chapter of CHAPTERS) {
      const line = specLine(chapter.id);
      expect(line.title.length).toBeGreaterThan(0);
      expect(line.detail.length).toBeGreaterThan(0);
    }
  });
});
