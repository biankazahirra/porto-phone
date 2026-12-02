import { CHAPTERS, CV_META, type ChapterId, type CvItem } from "./cv";

export type SpecLine = { title: string; detail: string; detailShort: string };

const itemsOf = (id: ChapterId) => CHAPTERS.find((chapter) => chapter.id === id)!.items;

const only = <K extends CvItem["kind"]>(items: CvItem[], kind: K) =>
  items.flatMap((item) => (item.kind === kind ? [item as Extract<CvItem, { kind: K }>] : []));

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

function shortDetail(detail: string) {
  if (detail.length <= 40) return detail;
  const words = detail.split(" · ");
  let result = "";
  for (const word of words) {
    const next = result ? `${result} · ${word}` : word;
    if (next.length > 37) break;
    result = next;
  }
  return `${result || detail.slice(0, 37).trimEnd()}…`;
}

function spec(title: string, detail: string): SpecLine {
  return { title, detail, detailShort: shortDetail(detail) };
}

export function specLine(id: ChapterId): SpecLine {
  switch (id) {
    case "profile":
      return spec("SIM · IDENTITY", `${CV_META.name} · ${CV_META.location}`);

    case "skills": {
      const skillGroups = only(itemsOf("skills"), "skillGroup");
      const skills = skillGroups.flatMap((group) => group.skills);
      return spec(`SoC · ${skills.length} CORES`, skills.slice(0, 4).join(" · "));
    }

    case "experience": {
      const roles = only(itemsOf("experience"), "timeline");
      const organizations = [...new Set(roles.map((role) => role.title.split(" · ").at(-1)!))];
      return spec(`BATTERY · ${plural(roles.length, "CYCLE").toUpperCase()}`, organizations.slice(0, 2).join(" · "));
    }

    case "education": {
      const studies = only(itemsOf("education"), "timeline")[0];
      const credits = studies.period.match(/\d+ credits completed/i)?.[0];
      const gpa = studies.description.match(/[\d.]+\/4\.00/)?.[0];
      return spec(`STORAGE · ${studies.title.split(" · ")[0].toUpperCase()}`, [credits, gpa ? `GPA ${gpa}` : undefined].filter(Boolean).join(" · "));
    }

    case "projects": {
      const projects = only(itemsOf("projects"), "project");
      return spec(`DISPLAY · ${plural(projects.length, "PROJECT").toUpperCase()}`, projects[0].stack.slice(0, 3).join(" · "));
    }

    case "contact": {
      const actions = only(itemsOf("contact"), "action");
      return spec("ANTENNA · SIGNAL: STRONG", actions.slice(0, 2).map((action) => action.label.split(" · ")[0]).join(" · "));
    }
  }
}
