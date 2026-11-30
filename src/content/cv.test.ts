import { describe, expect, it } from "vitest";
import { CV_APPS, CV_META, DECORATIVE_APPS, DOCK_APPS } from "./cv";

describe("cv content", () => {
  it("has five apps in order", () => {
    expect(CV_APPS.map((a) => a.id)).toEqual([
      "profile",
      "projects",
      "experience",
      "skills",
      "contact",
    ]);
  });

  it("gives every app title, emoji, color, caption, and items", () => {
    for (const app of CV_APPS) {
      expect(app.title.length).toBeGreaterThan(0);
      expect(app.emoji.length).toBeGreaterThan(0);
      expect(app.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(app.caption.length).toBeGreaterThan(0);
      expect(app.items.length).toBeGreaterThan(0);
    }
  });

  it("uses five distinct app colors", () => {
    expect(new Set(CV_APPS.map((a) => a.color)).size).toBe(5);
  });

  it("has meta name, role, location, and email", () => {
    for (const value of Object.values(CV_META)) {
      expect(value.length).toBeGreaterThan(0);
    }
  });

  it("keeps item kinds valid for their app", () => {
    const byId = Object.fromEntries(CV_APPS.map((a) => [a.id, a]));
    expect(byId.projects.items.every((i) => i.kind === "project")).toBe(true);
    expect(byId.experience.items.every((i) => i.kind === "timeline")).toBe(true);
    expect(byId.skills.items.every((i) => i.kind === "skill")).toBe(true);
    expect(byId.contact.items.some((i) => i.kind === "action")).toBe(true);
  });

  it("gives projects a stack and links, skills a level, actions an href", () => {
    for (const item of CV_APPS.flatMap((a) => a.items)) {
      if (item.kind === "project") {
        expect(item.stack.length).toBeGreaterThan(0);
        expect(item.href).toBeDefined();
      }
      if (item.kind === "skill") expect(item.level.length).toBeGreaterThan(0);
      if (item.kind === "action") expect(item.href.length).toBeGreaterThan(0);
    }
  });

  it("has three decorative apps and four dock icons", () => {
    expect(DECORATIVE_APPS).toHaveLength(3);
    expect(DOCK_APPS).toHaveLength(4);
  });
});
