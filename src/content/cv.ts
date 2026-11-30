export type ChapterId =
  | "profile"
  | "skills"
  | "experience"
  | "education"
  | "projects"
  | "contact";

export type CvItem =
  | { kind: "profile"; avatar: string; name: string; role: string }
  | { kind: "text"; text: string }
  | { kind: "chips"; chips: string[] }
  | {
      kind: "project";
      title: string;
      description: string;
      stack: string[];
      href?: string;
    }
  | { kind: "timeline"; period: string; title: string; description: string }
  | { kind: "skill"; name: string; level: string }
  | { kind: "action"; label: string; href: string; primary?: boolean }
  | { kind: "call"; title: string; from: string };

export type Chapter = {
  id: ChapterId;
  title: string;
  component: string;
  accent: string;
  caption: string;
  why: string;
  items: CvItem[];
};

export const CV_META = {
  name: "Your Name",
  role: "IT Enthusiast · Full-Stack Developer",
  location: "Indonesia",
  email: "hello@email.com",
  gpa: "3.7",
};

export const CHAPTERS: Chapter[] = [
  {
    id: "profile",
    title: "Profile",
    component: "SIM",
    accent: "#5eead4",
    caption: "A SIM is your identity on the network. This is mine.",
    why: "// why a SIM? it says who is on the network",
    items: [
      { kind: "profile", avatar: "YN", name: "Your Name", role: "IT Enthusiast · Full-Stack Developer" },
      {
        kind: "text",
        text: "I build digital products that are clean, fast, and enjoyable to use. Replace this text with your own introduction.",
      },
      { kind: "chips", chips: ["Based in Indonesia", "Open to work", "Coffee-driven"] },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    component: "SoC",
    accent: "#60a5fa",
    caption: "The chip decides what a device can do. These are my cores.",
    why: "// why a chip? it defines what the device can do",
    items: [
      { kind: "skill", name: "JavaScript / TypeScript", level: "Advanced" },
      { kind: "skill", name: "React and Vue", level: "Advanced" },
      { kind: "skill", name: "Node.js", level: "Intermediate" },
      { kind: "skill", name: "Python", level: "Intermediate" },
      { kind: "skill", name: "SQL and Databases", level: "Intermediate" },
      { kind: "skill", name: "Git and Docker", level: "Basic+" },
      { kind: "skill", name: "Testing (Jest)", level: "Basic+" },
      { kind: "skill", name: "UI/UX (Figma)", level: "Basic+" },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    component: "Battery",
    accent: "#fbbf24",
    caption: "Every role is a charge cycle. Runtime is experience.",
    why: "// why a battery? each role is one charge cycle",
    items: [
      {
        kind: "timeline",
        period: "2024 – present",
        title: "Junior Developer · Company A",
        description: "Building web features and improving app performance.",
      },
      {
        kind: "timeline",
        period: "2023",
        title: "IT Support Intern · Company B",
        description: "Managed the network and supported internal users.",
      },
    ],
  },
  {
    id: "education",
    title: "Education",
    component: "Storage",
    accent: "#a3e635",
    caption: "Storage is where knowledge is kept.",
    why: "// why storage? it is where knowledge lives",
    items: [
      {
        kind: "timeline",
        period: "2020 – 2024",
        title: "B.Sc. Informatics · University C",
        description: "Focused on software engineering.",
      },
      {
        kind: "project",
        title: "Front-End Developer Certificate",
        description: "Issuer · 2023",
        stack: ["React", "Web"],
      },
      {
        kind: "project",
        title: "Cloud Practitioner",
        description: "Issuer · 2024",
        stack: ["Cloud"],
      },
      {
        kind: "project",
        title: "IT Support Certificate",
        description: "Issuer · 2022",
        stack: ["Networking"],
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    component: "Display",
    accent: "#a78bfa",
    caption: "The display shows what the device produces: my work.",
    why: "// why a display? it shows what the device produces",
    items: [
      {
        kind: "project",
        title: "Online Store",
        description: "E-commerce app with cart and payments.",
        stack: ["React", "Node.js", "MySQL"],
        href: "#",
      },
      {
        kind: "project",
        title: "Analytics Dashboard",
        description: "Real-time sales data visualization.",
        stack: ["Vue", "Python", "Chart.js"],
        href: "#",
      },
      {
        kind: "project",
        title: "Campus Chatbot",
        description: "Q&A assistant for new students.",
        stack: ["Python", "NLP", "API"],
        href: "#",
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    component: "Antenna",
    accent: "#fb7185",
    caption: "No signal, no connection. Let’s connect.",
    why: "// why an antenna? no signal, no connection",
    items: [
      { kind: "call", title: "Let’s work together", from: "status: available for new projects" },
      { kind: "action", label: "Send Email", href: "mailto:hello@email.com", primary: true },
      { kind: "action", label: "WhatsApp", href: "#" },
      { kind: "action", label: "Download CV (PDF)", href: "#" },
      { kind: "action", label: "GitHub · LinkedIn", href: "#" },
    ],
  },
];
