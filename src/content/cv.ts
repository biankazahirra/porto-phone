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
  | { kind: "skillGroup"; category: string; skills: string[] }
  | {
      kind: "project";
      title: string;
      description: string;
      stack: string[];
      href?: string;
    }
  | { kind: "timeline"; period: string; title: string; description: string }
  | { kind: "action"; label: string; href: string }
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
  name: "Bianka Zahirra Putri",
  role: "Operations Support – IT & Management System",
  location: "Cilegon, Banten, Indonesia",
  email: "biankaazahirra@gmail.com",
  phone: "+62 895-1679-8196",
  github: "https://github.com/biankazahirra",
  linkedin: "https://www.linkedin.com/in/bianka-zahirra-putri/",
  personalPage: "https://biankazahirra.vercel.app/",
};

export const CLOSING_COPY = {
  headline: "Thank you for taking me apart. Let's build something together.",
  supporting: "Available for new opportunities",
  statuses: ["Assembling...", "Testing...", "Shipping ✓"],
  screenStatus: "> status: all systems operational",
  screenThanks: "Thank you",
  repeat: "Take it apart again ↺",
  captionCode: "END / SYSTEM STATUS",
  captionTitle: "All systems operational.",
  moreWays: "More ways to reach me ↑",
};

const whatsappHref = `https://wa.me/${CV_META.phone.replace(/\D/g, "")}`;
const phoneHref = `tel:${CV_META.phone.replace(/[^\d+]/g, "")}`;

export const CHAPTERS: Chapter[] = [
  {
    id: "profile",
    title: "Profile",
    component: "SIM",
    accent: "#5eead4",
    caption: "A SIM is your identity on the network. This is mine.",
    why: "// why a SIM? it says who is on the network",
    items: [
      {
        kind: "profile",
        avatar: "BP",
        name: CV_META.name,
        role: CV_META.role,
      },
      {
        kind: "text",
        text: "I support procurement, document control and KPI reporting. When I found myself retyping the same contract details, I built a Laravel and MySQL tool for my own daily work. I’m interested in IT support and systems analysis.",
      },
      {
        kind: "chips",
        chips: ["Cilegon, Banten", "Operations Support", "Laravel · MySQL", "English B1"],
      },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    component: "SoC",
    accent: "#60a5fa",
    caption: "The chip decides what a device can do. These are the tools and capabilities I use.",
    why: "// why a chip? it defines what the device can do",
    items: [
      {
        kind: "skillGroup",
        category: "Administrative & Operations",
        skills: [
          "Procurement documentation",
          "Invoice administration",
          "Vendor coordination",
          "PO and contract records",
          "Document control",
          "Data entry",
          "KPI reporting",
          "Document archiving",
        ],
      },
      {
        kind: "skillGroup",
        category: "Data & Database",
        skills: [
          "Microsoft Excel",
          "Microsoft Access",
          "MySQL",
          "SQL fundamentals",
          "Database tables and relationships",
          "Queries",
          "Forms and reports",
        ],
      },
      {
        kind: "skillGroup",
        category: "Systems & Web Technologies",
        skills: ["Laravel", "PHP", "HTML", "CSS", "JavaScript", "XAMPP", "phpMyAdmin"],
      },
      {
        kind: "skillGroup",
        category: "Productivity Tools",
        skills: [
          "Microsoft Word",
          "Google Docs",
          "Google Sheets",
          "Google Drive",
          "E-Office systems",
        ],
      },
      {
        kind: "skillGroup",
        category: "Professional Strengths",
        skills: [
          "Problem solving",
          "Self-learning",
          "Adaptability",
          "Communication",
          "Attention to detail",
          "Willingness to learn",
        ],
      },
      {
        kind: "skillGroup",
        category: "Languages",
        skills: ["Indonesian · Native", "English · Intermediate (B1)", "Previous TOEFL score · 513"],
      },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    component: "Battery",
    accent: "#fbbf24",
    caption: "Each role is a charge cycle. Runtime is experience.",
    why: "// why a battery? each role is one charge cycle",
    items: [
      {
        kind: "timeline",
        period: "May 2025 – Present · Cilegon, Banten",
        title: "Operations Support – IT & Management System · PT Krakatau Sarana Properti",
        description:
          "Prepare 15–20 LHSTP and vendor invoice documents monthly. Coordinate vendors and internal PICs, maintain PO and contract records, hand over invoice documents to Accounting, and consolidate KPI reports for ITMS and 21 other divisions using Excel.",
      },
      {
        kind: "timeline",
        period: "October 2024",
        title: "Event Secretary · Computer Science Showdown 2024 · Himakom",
        description:
          "Prepared proposals, meeting minutes, and accountability reports, and organized event documents for more than 50 committee members in Google Drive.",
      },
      {
        kind: "timeline",
        period: "March 2024 – December 2024",
        title: "Secretariat Bureau Member · Himakom, Universitas Lampung",
        description:
          "Managed and archived more than 100 organization documents, supported inventory and asset administration, and coordinated with other divisions.",
      },
      {
        kind: "timeline",
        period: "August 2023 – December 2023 · Bandar Lampung",
        title: "Teaching Assistant · Logic Course · Universitas Lampung",
        description:
          "Tutored students, prepared learning materials and practice questions, and supported course activities. Contributed to a 94% student pass rate during the teaching-assistant period.",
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
        period: "2022 – 2024 · 93 credits completed",
        title: "Computer Science Studies (not completed) · Universitas Lampung",
        description:
          "Last recorded GPA: 3.51/4.00. Relevant coursework: Database Systems, Information Systems Analysis and Design, Statistics, and Probability.",
      },
      {
        kind: "timeline",
        period: "2018 – 2021 · Cilegon, Banten",
        title: "Senior High School · Science · SMAN 1 Cilegon",
        description: "Average score: 89/100.",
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
        "kind": "project",
        "title": "Glyvia · Android glucose journal",
        "description": "I built a glucose journal that imports readings from compatible Bluetooth meters, checks for duplicates and keeps notes and insulin records on the device.",
        "stack": [
          "Kotlin",
          "Jetpack Compose",
          "Room"
        ],
        "href": "/case-studies/glyvia.html"
      },
      {
        "kind": "project",
        "title": "OpsLedger · Document automation",
        "description": "I built a tool for my daily paperwork so I can reuse contract details across handover reports and find related documents in one place.",
        "stack": [
          "Laravel",
          "MySQL"
        ],
        "href": "/case-studies/itms-one.html"
      },
      {
        "kind": "project",
        "title": "Hallistic · Room booking",
        "description": "I wrote the software requirements specification (SKPL) for our university team’s booking system.",
        "stack": [
          "Requirements documentation"
        ],
        "href": "https://github.com/biankazahirra/Hallistic"
      },
      {
        "kind": "project",
        "title": "Nanti Ingatkan Aku",
        "description": "I built an offline notebook to remember where I put things, track borrowed items and set reminders.",
        "stack": [
          "Flutter",
          "Riverpod",
          "SQLite"
        ],
        "href": "https://github.com/biankazahirra/Nanti-Ingatkan-Aku"
      },
      {
        "kind": "project",
        "title": "PROPLAN · Project planning",
        "description": "A university group project exploring how to organize project plans in a desktop application.",
        "stack": [
          "JavaFX",
          "MySQL"
        ]
      },
      {
        "kind": "project",
        "title": "Teardown portfolio",
        "description": "I turned my résumé into a phone you can take apart by scrolling. Each component reveals a chapter of my experience.",
        "stack": [
          "TypeScript",
          "Vite"
        ],
        "href": "https://github.com/biankazahirra/porto-phone"
      }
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
      {
        kind: "call",
        title: "Let’s connect",
        from: `${CV_META.role} · ${CV_META.location}`,
      },
      { kind: "action", label: "Email · biankaazahirra@gmail.com", href: `mailto:${CV_META.email}` },
      { kind: "action", label: `Call · ${CV_META.phone}`, href: phoneHref },
      { kind: "action", label: "WhatsApp", href: whatsappHref },
      { kind: "action", label: "GitHub · biankazahirra", href: CV_META.github },
      { kind: "action", label: "LinkedIn · biankazahirra", href: CV_META.linkedin },
      { kind: "action", label: "Personal Page", href: CV_META.personalPage },
    ],
  },
];
