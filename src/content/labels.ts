import { CHAPTERS, CV_META, type ChapterId, type CvItem } from "./cv";

export type SpecLine = { title: string; detail: string };

const itemsOf = (id: ChapterId) => CHAPTERS.find((chapter) => chapter.id === id)!.items;

const only = <K extends CvItem["kind"]>(items: CvItem[], kind: K) =>
  items.flatMap((item) => (item.kind === kind ? [item as Extract<CvItem, { kind: K }>] : []));

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function specLine(id: ChapterId): SpecLine {
  switch (id) {
    case "profile":
      return {
        title: "SIM · IDENTITY",
        detail: `${CV_META.name} · ${CV_META.location}`,
      };

    case "skills": {
      const skillGroups = only(itemsOf("skills"), "skillGroup");
      const skills = skillGroups.flatMap((group) => group.skills);
      return {
        title: `SoC · ${skills.length} CORES`,
        detail: skills.slice(0, 4).join(" · "),
      };
    }

    case "experience": {
      const roles = only(itemsOf("experience"), "timeline");
      const organizations = [...new Set(roles.map((role) => role.title.split(" · ").at(-1)!))];
      return {
        title: `BATTERY · ${plural(roles.length, "CYCLE").toUpperCase()}`,
        detail: organizations.slice(0, 2).join(" · "),
      };
    }

    case "education": {
      const studies = only(itemsOf("education"), "timeline")[0];
      const credits = studies.period.match(/\d+ credits completed/i)?.[0];
      const gpa = studies.description.match(/[\d.]+\/4\.00/)?.[0];
      return {
        title: `STORAGE · ${studies.title.split(" · ")[0].toUpperCase()}`,
        detail: [credits, gpa ? `GPA ${gpa}` : undefined].filter(Boolean).join(" · "),
      };
    }

    case "projects": {
      const projects = only(itemsOf("projects"), "project");
      return {
        title: `DISPLAY · ${plural(projects.length, "PROJECT").toUpperCase()}`,
        detail: projects[0].stack.slice(0, 3).join(" · "),
      };
    }

    case "contact": {
      const actions = only(itemsOf("contact"), "action");
      return {
        title: "ANTENNA · SIGNAL: STRONG",
        detail: actions.slice(0, 2).map((action) => action.label.split(" · ")[0]).join(" · "),
      };
    }
  }
}
