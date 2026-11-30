import { CHAPTERS, CV_META, type ChapterId, type CvItem } from "./cv";

export type SpecLine = { title: string; detail: string };

const itemsOf = (id: ChapterId) => CHAPTERS.find((c) => c.id === id)!.items;

const only = <K extends CvItem["kind"]>(items: CvItem[], kind: K) =>
  items.flatMap((item) => (item.kind === kind ? [item as Extract<CvItem, { kind: K }>] : []));

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function specLine(id: ChapterId): SpecLine {
  switch (id) {
    case "profile":
      return {
        title: "SIM · IDENTITY",
        detail: `${CV_META.name} · ${CV_META.location}`,
      };

    case "skills": {
      const skills = only(itemsOf("skills"), "skill");
      return {
        title: `SoC · ${skills.length} CORES`,
        detail: skills
          .slice(0, 4)
          .map((s) => s.name.split(" ")[0])
          .join(", "),
      };
    }

    case "experience": {
      const timeline = only(itemsOf("experience"), "timeline");
      const internships = timeline.filter((t) => t.title.includes("Intern"));
      const roles = timeline.length - internships.length;
      const parts: string[] = [];
      if (roles > 0) parts.push(plural(roles, "role"));
      if (internships.length > 0) parts.push(plural(internships.length, "internship"));
      return {
        title: `BATTERY · ${plural(timeline.length, "CYCLE").toUpperCase()}`,
        detail: parts.join(" + "),
      };
    }

    case "education": {
      const degree = only(itemsOf("education"), "timeline")[0];
      const certificates = only(itemsOf("education"), "project");
      return {
        title: `STORAGE · ${degree.title.split(" · ")[0].toUpperCase()}`,
        detail: `GPA ${CV_META.gpa} · ${plural(certificates.length, "certificate")}`,
      };
    }

    case "projects": {
      const projects = only(itemsOf("projects"), "project");
      return {
        title: `DISPLAY · ${plural(projects.length, "PROJECT").toUpperCase()}`,
        detail: "rendered, shipped, live",
      };
    }

    case "contact":
      return { title: "ANTENNA · SIGNAL: STRONG", detail: "reply within 24h" };
  }
}
