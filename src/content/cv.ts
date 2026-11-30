export type AppId = "profile" | "projects" | "experience" | "skills" | "contact";

export type CvItem =
  | { kind: "profile"; avatar: string; name: string; role: string }
  | { kind: "text"; text: string }
  | { kind: "chips"; chips: string[] }
  | {
      kind: "project";
      emoji: string;
      title: string;
      description: string;
      stack: string[];
      href?: string;
    }
  | { kind: "timeline"; period: string; title: string; description: string }
  | { kind: "skill"; name: string; level: string }
  | { kind: "action"; label: string; href: string; primary?: boolean }
  | { kind: "call"; title: string; from: string };

export type CvApp = {
  id: AppId;
  title: string;
  emoji: string;
  color: string;
  caption: string;
  items: CvItem[];
};

export const CV_META = {
  name: "Your Name",
  role: "IT Enthusiast · Full-Stack Developer",
  location: "Indonesia",
  email: "hello@email.com",
};

export const CV_APPS: CvApp[] = [
  {
    id: "profile",
    title: "Profile",
    emoji: "👤",
    color: "#ff7a9a",
    caption: "Nice to meet you",
    items: [
      { kind: "profile", avatar: "🧑‍💻", name: "Your Name", role: "IT Enthusiast · Full-Stack Developer" },
      {
        kind: "text",
        text: "Hi! I enjoy building digital products that are clean, fast, and fun to use. Replace this text with your own introduction.",
      },
      { kind: "chips", chips: ["📍 Indonesia", "☕ Coffee lover", "🎮 Gamer", "🚀 Fast learner"] },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    emoji: "🖼️",
    color: "#7c9cff",
    caption: "Things I have built",
    items: [
      {
        kind: "project",
        emoji: "🛒",
        title: "Online Store",
        description: "E-commerce app with cart and payments.",
        stack: ["React", "Node.js", "MySQL"],
        href: "#",
      },
      {
        kind: "project",
        emoji: "📊",
        title: "Analytics Dashboard",
        description: "Real-time sales data visualization.",
        stack: ["Vue", "Python", "Chart.js"],
        href: "#",
      },
      {
        kind: "project",
        emoji: "🤖",
        title: "Campus Chatbot",
        description: "Q&A assistant for new students.",
        stack: ["Python", "NLP", "API"],
        href: "#",
      },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    emoji: "📝",
    color: "#ffb347",
    caption: "Work and education",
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
      {
        kind: "timeline",
        period: "2020 – 2024",
        title: "B.Sc. Informatics · University C",
        description: "Focused on software engineering. GPA 3.7.",
      },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    emoji: "⚙️",
    color: "#3ddc84",
    caption: "Switch every skill on!",
    items: [
      { kind: "skill", name: "JavaScript / TypeScript", level: "Advanced" },
      { kind: "skill", name: "React and Vue", level: "Advanced" },
      { kind: "skill", name: "Node.js", level: "Intermediate" },
      { kind: "skill", name: "Python", level: "Intermediate" },
      { kind: "skill", name: "SQL and Databases", level: "Intermediate" },
      { kind: "skill", name: "Git and Docker", level: "Basic+" },
      { kind: "skill", name: "UI/UX (Figma)", level: "Basic+" },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    emoji: "📞",
    color: "#34c759",
    caption: "Let’s talk and collaborate",
    items: [
      { kind: "call", title: "Let’s work together! 🚀", from: "Incoming call from: Dream Recruiter 😄" },
      { kind: "action", label: "✉️ Send Email", href: "mailto:hello@email.com", primary: true },
      { kind: "action", label: "💬 WhatsApp", href: "#" },
      { kind: "action", label: "⬇️ Download CV (PDF)", href: "#" },
      { kind: "action", label: "🐙 GitHub · 💼 LinkedIn", href: "#" },
    ],
  },
];

export const DECORATIVE_APPS = [
  { label: "Music", emoji: "🎵", color: "#c58bff" },
  { label: "Camera", emoji: "📷", color: "#555555" },
  { label: "Maps", emoji: "🗺️", color: "#6ad1ff" },
];

export const DOCK_APPS = ["📞", "💬", "🌐", "🎧"];
