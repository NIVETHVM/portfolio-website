// The Experience section on the home page. Edit roles, dates and lines here.

export type Role = {
  when: string;
  now?: boolean;
  role: string;
  org: string;
  line: string;
  tags: string[];
};

export const WORK: Role[] = [
  {
    when: "Aug 2026 – now",
    now: true,
    role: "Full Stack Developer Intern",
    org: "Cognifyr",
    line: "Building an ERPNext system for a client company: the whole workflow from quotation to final invoice and deal closure, with custom reports for every stage.",
    tags: ["ERPNext", "Frappe"],
  },
  {
    when: "May – Jun 2025",
    role: "Game Development Intern",
    org: "Rextech Studios",
    line: "Built and shipped Reverse Tic-Tac-Toe to the Play Store (500+ downloads), with an inverted-Minimax AI on three levels, Photon Fusion multiplayer and AdMob.",
    tags: ["Unity", "C#", "Photon Fusion"],
  },
  {
    when: "Jan 2025 – Jan 2026",
    role: "Freelance Developer",
    org: "A CA firm and a finance client",
    line: "A GST reconciliation desktop app, and an AI invoice pipeline in n8n that runs on AWS and cut manual entry by about 80%.",
    tags: ["Python", "n8n", "AWS"],
  },
];

export const TEACHING: Role[] = [
  {
    when: "Jul – Nov 2026",
    role: "DSA Instructor",
    org: "ACES CUSAT",
    line: "Weekly sessions for 40–60 students on data structures, algorithms and LeetCode problem solving.",
    tags: ["DSA", "LeetCode"],
  },
  {
    when: "Feb 2026",
    role: "Unity Workshop Instructor",
    org: "Vibhava",
    line: "An online Unity basics workshop for 50+ students, from core concepts to building something hands-on.",
    tags: ["Unity"],
  },
];
