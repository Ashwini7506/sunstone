/**
 * Sunstone conversational onboarding — Q1 → Q16 + Q-Goal (future-oriented).
 *
 * Order locked: evidence questions first, "what do you want to be" LAST.
 * Per Ashwini's principle: students dump everything they've done first,
 * then with that fresh in mind pick the target. Answer is grounded, not fantasy.
 *
 * Each question is one screen, one bigger type. Skip allowed and tracked.
 */

export type QuestionPhase =
  | "school"
  | "11_12"
  | "college"
  | "skills"
  | "goal";

export type AnswerType =
  | "chips_single" // pick one chip
  | "chips_multi" // pick any
  | "text_short" // single-line free text
  | "text_long" // multi-line free text
  | "text_with_chips"; // chip suggestions + free text override

export interface QuestionDef {
  id: string;
  step: number; // 1 … 16
  phase: QuestionPhase;
  phaseLabel: string;
  question: string;
  caption?: string;
  type: AnswerType;
  chips?: string[];
  placeholder?: string;
  voiceEnabled?: boolean;
  skippable?: boolean;
}

export const QUESTIONS: QuestionDef[] = [
  // ─── Phase 1 — School ───
  {
    id: "school_name",
    step: 1,
    phase: "school",
    phaseLabel: "Phase 1 · School",
    question: "Where did you study till Class 10?",
    caption: "School name and city.",
    type: "text_short",
    placeholder: "e.g. DPS Greater Noida",
    voiceEnabled: true,
    skippable: true,
  },
  {
    id: "school_known_for",
    step: 2,
    phase: "school",
    phaseLabel: "Phase 1 · School",
    question: "What were you known for in school?",
    caption: "Pick all that apply. No prizes needed — just what you spent time on.",
    type: "chips_multi",
    chips: [
      "Academics",
      "Sports",
      "Music",
      "Theatre / Drama",
      "Cultural / Dance",
      "Debate / MUN",
      "A specific club",
      "Coding / Tech",
      "Nothing specific",
    ],
    skippable: true,
  },
  {
    id: "school_prizes",
    step: 3,
    phase: "school",
    phaseLabel: "Phase 1 · School",
    question: "Any prizes or certificates from school you remember?",
    caption: "Olympiads, sports medals, quiz wins, scholarships — anything.",
    type: "text_with_chips",
    chips: [
      "Olympiad",
      "Sports medal",
      "Cultural",
      "Quiz",
      "Scholarship",
      "Nothing I remember",
    ],
    placeholder: "Tell us about one you remember…",
    skippable: true,
  },
  {
    id: "school_leadership",
    step: 4,
    phase: "school",
    phaseLabel: "Phase 1 · School",
    question: "Any leadership role in school?",
    caption: "Class monitor, prefect, captain — anything counts.",
    type: "chips_multi",
    chips: [
      "Class monitor",
      "Prefect",
      "House captain",
      "Club lead",
      "Team / sports captain",
      "None",
    ],
    skippable: true,
  },

  // ─── Phase 2 — Class 11-12 ───
  {
    id: "stream_11_12",
    step: 5,
    phase: "11_12",
    phaseLabel: "Phase 2 · Class 11–12",
    question: "Which stream did you take in 11–12?",
    type: "chips_single",
    chips: [
      "PCM",
      "PCB",
      "PCMB",
      "Commerce with Maths",
      "Commerce without Maths",
      "Humanities",
      "Other",
    ],
    skippable: false,
  },
  {
    id: "entrance_exams",
    step: 6,
    phase: "11_12",
    phaseLabel: "Phase 2 · Class 11–12",
    question: "Any entrance exam attempted?",
    caption: "Pick all that apply.",
    type: "chips_multi",
    chips: [
      "JEE Main",
      "JEE Advanced",
      "NEET",
      "KVPY",
      "NTSE",
      "Olympiads",
      "CUET",
      "State CET",
      "None",
    ],
    skippable: true,
  },
  {
    id: "outside_academics_11_12",
    step: 7,
    phase: "11_12",
    phaseLabel: "Phase 2 · Class 11–12",
    question: "Anything outside academics in 11–12?",
    caption: "Sports, music, debate, hackathons, NCC, NSS — anything counts.",
    type: "text_with_chips",
    chips: [
      "Sports",
      "Music",
      "Debate / MUN",
      "Hackathon",
      "Coding",
      "Cultural",
      "NCC / NSS",
      "Nothing specific",
    ],
    placeholder: "Tell us more…",
    skippable: true,
  },

  // ─── Phase 3 — College so far ───
  {
    id: "subject_enjoyed",
    step: 8,
    phase: "college",
    phaseLabel: "Phase 3 · College",
    question: "Any subject or course in college you actually enjoyed?",
    type: "text_short",
    placeholder: "e.g. Digital Electronics, Linear Algebra…",
    skippable: true,
  },
  {
    id: "walk_through_project",
    step: 9,
    phase: "college",
    phaseLabel: "Phase 3 · College",
    question: "Walk me through one project you've worked on.",
    caption: "Course project, side project, anything. What was your role? What shipped?",
    type: "text_long",
    voiceEnabled: true,
    placeholder:
      "We built X using Y. My role was Z. The hardest part was… The result was…",
    skippable: true,
  },
  {
    id: "internship",
    step: 10,
    phase: "college",
    phaseLabel: "Phase 3 · College",
    question: "Any internship, even 2 weeks?",
    type: "text_with_chips",
    chips: ["No, not yet"],
    placeholder: "Company, role, duration, what you did…",
    skippable: true,
  },
  {
    id: "club_society",
    step: 11,
    phase: "college",
    phaseLabel: "Phase 3 · College",
    question: "Any club, society, or fest role?",
    caption: "Pick all that apply.",
    type: "chips_multi",
    chips: [
      "Tech club",
      "Cultural",
      "Fest organising",
      "E-cell",
      "Coding club",
      "Debating",
      "Sports team",
      "None yet",
    ],
    skippable: true,
  },

  // ─── Phase 4 — Skills + tools ───
  {
    id: "tools_used",
    step: 12,
    phase: "skills",
    phaseLabel: "Phase 4 · Skills",
    question: "What tools / software have you used?",
    caption: "Pick everything you've ever opened.",
    type: "chips_multi",
    chips: [
      "Excel",
      "Word",
      "PowerPoint",
      "Google Sheets",
      "Python",
      "Java",
      "C / C++",
      "SQL",
      "R",
      "Git",
      "Figma",
      "Canva",
      "Premiere",
      "Photoshop",
      "Tableau",
      "Power BI",
    ],
    skippable: false,
  },
  {
    id: "certifications",
    step: 13,
    phase: "skills",
    phaseLabel: "Phase 4 · Skills",
    question: "Any certifications or online courses?",
    type: "chips_multi",
    chips: [
      "Coursera",
      "NPTEL",
      "Udemy",
      "LinkedIn Learning",
      "YouTube self-study",
      "Google certs",
      "AWS / Azure",
      "None",
    ],
    skippable: true,
  },
  {
    id: "ai_tools",
    step: 14,
    phase: "skills",
    phaseLabel: "Phase 4 · Skills",
    question: "Which AI tools do you actually use?",
    type: "chips_multi",
    chips: [
      "ChatGPT",
      "Claude",
      "Gemini",
      "Perplexity",
      "GitHub Copilot",
      "Cursor",
      "I don't use AI tools",
    ],
    skippable: true,
  },
  {
    id: "languages",
    step: 15,
    phase: "skills",
    phaseLabel: "Phase 4 · Skills",
    question: "Languages you read, write, speak?",
    type: "chips_multi",
    chips: [
      "English",
      "Hindi",
      "Tamil",
      "Telugu",
      "Bengali",
      "Marathi",
      "Punjabi",
      "Gujarati",
      "Kannada",
      "Malayalam",
      "Odia",
      "Assamese",
      "Urdu",
    ],
    skippable: false,
  },

  // ─── Phase 5 — Goal (last, framed by everything above) ───
  {
    id: "target_profession",
    step: 16,
    phase: "goal",
    phaseLabel: "Phase 5 · Goal",
    question: "What do you want to do for work?",
    caption: "Pick up to 3. Or pick neither and say you don't know — no commitment.",
    type: "chips_multi",
    chips: [
      "Software Engineer",
      "Data Analyst",
      "Data Engineer",
      "Data Scientist",
      "Product Manager",
      "UX / Product Designer",
      "Business Analyst",
      "Consulting",
      "Investment Banking",
      "Finance / FP&A",
      "Marketing",
      "Sales / Business Development",
      "Operations",
      "HR",
      "Content / Creator",
      "Teaching",
      "Government job (UPSC)",
      "PSU",
      "MS abroad",
      "MBA",
      "Entrepreneurship",
      "Defense / Armed forces",
      "I don't know yet",
      "I want to explore and find out",
    ],
    skippable: false,
  },
];

export const TOTAL_STEPS = QUESTIONS.length;

export function getQuestion(step: number) {
  return QUESTIONS.find((q) => q.step === step);
}

export function nextStep(currentStep: number): number | null {
  return currentStep < TOTAL_STEPS ? currentStep + 1 : null;
}

export function prevStep(currentStep: number): number | null {
  return currentStep > 1 ? currentStep - 1 : null;
}
