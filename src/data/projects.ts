// All project content lives here. Edit text, links and stats in one place.

export type Area = "games" | "software" | "ai";

export type VisualKey =
  | "ttt"
  | "plat"
  | "bank"
  | "gst"
  | "inv"
  | "drip"
  | "echo"
  | "rag";

export type Project = {
  key: VisualKey;
  area: Area;
  name: string;
  short: string;
  desc: string;
  stat: string;
  stack: string[];
  link?: { label: string; href: string };
  // Clip shown in the Selected work box and on the area page. Put the file in
  // public/work/ and set src to "/work/<file>.mp4". poster is a still frame shown while
  // it loads (and on phones). portrait: true for phone recordings. fit: "contain" shows
  // the whole frame instead of filling the box, with bg as the colour around it.
  video?: { src: string; poster?: string; portrait?: boolean; fit?: "contain"; bg?: string };
  tag: string;
  facts: [string, string][];
};

export const AREA_LABEL: Record<Area, string> = {
  games: "Game Dev",
  software: "Software Dev",
  ai: "AI & Automation",
};

export const AREA_HREF: Record<Area, string> = {
  games: "/game-dev/",
  software: "/software/",
  ai: "/ai/",
};

export const PROJECTS: Project[] = [
  {
    key: "ttt",
    area: "games",
    name: "Reverse Tic-Tac-Toe",
    video: { src: "/work/ttt.mp4", poster: "/work/ttt.jpg", portrait: true },
    short: "Tic-Tac-Toe",
    desc: "Tic-tac-toe where three in a row loses. The AI opponent is Minimax turned inside out: it steers you into three instead of trying to win.",
    stat: "500+ Play Store downloads",
    stack: ["Unity", "C#", "Photon Fusion", "AdMob", "Figma"],
    link: {
      label: "Play Store",
      href: "https://play.google.com/store/apps/details?id=copycat.tictactoe.online&hl=en_IN",
    },
    tag: "Shipped · Rextech Studios internship",
    facts: [
      ["Result", "500+ Play Store downloads"],
      ["When", "May to June 2025"],
      ["Modes", "3 AI levels, online play"],
      ["Money", "Google AdMob"],
    ],
  },
  {
    key: "plat",
    area: "games",
    name: "2D Platformer",
    video: { src: "/work/plat.mp4", poster: "/work/plat.jpg", fit: "contain", bg: "#121211" },
    short: "Platformer",
    desc: "Player physics, collisions and game state written by hand, with level pieces that snap together.",
    stat: "Personal project · April 2025",
    stack: ["Unity", "C#"],
    link: { label: "GitHub", href: "https://github.com/NIVETHVM/platformer_unity" },
    tag: "Personal project",
    facts: [
      ["When", "April 2025"],
      ["Built with", "Unity, C#"],
    ],
  },
  {
    key: "bank",
    area: "software",
    name: "Bank Statement Parser",
    video: { src: "/work/bank.mp4", poster: "/work/bank.jpg", fit: "contain", bg: "#212121" },
    short: "Bank parser",
    desc: "A desktop app that turns bank statement PDFs into Excel. It detects the bank from the first page, reads every page with OCR and flags the rows that need a second look.",
    stat: "PDF statements to Excel, with OCR",
    stack: ["OCR", "PDF parsing", "Excel export", "Desktop GUI"],
    tag: "Desktop app",
    facts: [
      ["Input", "Bank statement PDFs"],
      ["Output", "Excel (.xlsx)"],
      ["Bank", "Detected from page one"],
      ["Checks", "Flags rows for review"],
    ],
  },
  {
    key: "gst",
    area: "software",
    name: "GST reconciliation",
    video: { src: "/work/gst.mp4", poster: "/work/gst.jpg", fit: "contain", bg: "#121211" },
    short: "GST app",
    desc: "A desktop app that matches invoices against GSTR-2B for a CA firm, handles small mismatches and ships as one .exe.",
    stat: "Freelance · January 2025",
    stack: ["Python", "Pandas", "Tkinter"],
    tag: "Freelance · CA firm",
    facts: [
      ["When", "January 2025"],
      ["Matching", "Fuzzy, with tolerances"],
      ["Design", "Open/Closed, OOP"],
      ["Delivered as", "Standalone .exe"],
    ],
  },
  {
    key: "inv",
    area: "ai",
    name: "Invoice AI pipeline",
    video: { src: "/work/invoice.mp4", poster: "/work/invoice.jpg", fit: "contain", bg: "#171717" },
    short: "Invoices",
    desc: "Reads messy invoices with OCR, pulls the fields out with an LLM against a schema, checks them and posts clean rows to Google Sheets.",
    stat: "About 80% less manual entry",
    stack: ["n8n", "OCR", "LLM APIs", "Python", "Docker", "AWS EC2"],
    tag: "Freelance · Finance client",
    facts: [
      ["Result", "About 80% less manual entry"],
      ["Batch", "100+ invoices"],
      ["When", "January 2026"],
      ["Runs on", "n8n in Docker on AWS EC2"],
    ],
  },
  {
    key: "drip",
    area: "ai",
    name: "DripCheck",
    video: { src: "/work/drip.mp4", poster: "/work/drip.jpg", fit: "contain", bg: "#000" },
    short: "DripCheck",
    desc: "A smart mirror: say the word and it rates your outfit out of 10, with a style tip on the glass.",
    stat: "ESP32-CAM to a vision model, live",
    stack: ["ESP32", "C++", "FastAPI", "React", "WebSocket"],
    link: { label: "GitHub", href: "https://github.com/NIVETHVM/DripCheck" },
    tag: "Hardware + full stack",
    facts: [
      ["When", "June 2026"],
      ["Camera", "ESP32-CAM, voice trigger"],
      ["Backend", "FastAPI, vision model"],
      ["Display", "React overlay, TM1637"],
    ],
  },
  {
    key: "echo",
    area: "ai",
    name: "Echo",
    short: "Echo",
    desc: "A hearing-assist app that listens around you and flags the announcements that matter.",
    stat: "Hackathon project, expanded",
    stack: ["Flutter", "NLP", "n8n"],
    link: { label: "GitHub", href: "https://github.com/Hackstreet-hackathon/Echo" },
    tag: "Hackathon, then expanded",
    facts: [
      ["When", "November 2025"],
      ["Listens for", "Speech and announcements"],
      ["Alerts", "NLP priority, n8n calls"],
    ],
  },
  {
    key: "rag",
    area: "ai",
    name: "Financial RAG",
    short: "Financial RAG",
    desc: "Hybrid RAG for financial documents: fuses ChromaDB vector search with a Neo4j knowledge graph built using spaCy, then scores each answer for hallucination and re-prompts until it clears a threshold.",
    stat: "Scores its own answers and retries until they pass",
    stack: ["Python", "ChromaDB", "Neo4j", "spaCy", "OpenAI API", "Ollama"],
    tag: "Research project",
    facts: [
      ["When", "July 2026 to now"],
      ["Retrieval", "ChromaDB + Neo4j graph"],
      ["Safety net", "Hallucination score, re-prompt"],
      ["Models", "OpenAI, or Mistral via Ollama"],
    ],
  },
];

export const byArea = (a: Area) => PROJECTS.filter((p) => p.area === a);

export const SITE = {
  name: "Niveth VM",
  email: "nivethxvm@gmail.com",
  resume: "/Niveth-VM-Resume.pdf",
  github: "https://github.com/NIVETHVM/",
  linkedin: "https://www.linkedin.com/in/nivethvm/",
  leetcode: "https://leetcode.com/u/Niveth_VM/",
};
