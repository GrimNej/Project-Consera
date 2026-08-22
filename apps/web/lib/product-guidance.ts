export type GuideArea = "alerts" | "ask" | "intelligence" | "overview" | "projects";

type GuideStep = Readonly<{
  body: string;
  title: string;
}>;

type SurfaceGuide = Readonly<{
  description: string;
  label: string;
  tour: readonly GuideStep[];
  workflow: readonly GuideStep[];
}>;

export const guideVideoUrl = "https://youtu.be/uySUg5y46ss";

export const surfaceGuidance: Record<GuideArea, SurfaceGuide> = {
  overview: {
    description: "See what earned attention, what stayed quiet, and how much AI budget remains.",
    label: "Overview",
    tour: [
      {
        body: "The four totals show how many signals entered, were filtered, received deep analysis, and became alerts.",
        title: "Read the signal funnel",
      },
      {
        body: "The featured consequence is the highest priority published dossier across your active projects.",
        title: "Start with the consequence",
      },
      {
        body: "The AI budget card proves that deterministic filtering protects the daily Cortex allowance.",
        title: "Check cost protection",
      },
    ],
    workflow: [
      { body: "A reviewed profile defines what matters", title: "Project context" },
      { body: "Daily and focused scans collect fresh tech news", title: "Signal intake" },
      { body: "Rules remove noise before Cortex runs", title: "Relevance gates" },
      { body: "Cortex explains impact with owned citations", title: "Consequence" },
      { body: "Only material action earns an email", title: "Alert" },
    ],
  },
  projects: {
    description: "Create the reviewed context Consera uses to judge whether a signal matters.",
    label: "Projects",
    tour: [
      {
        body: "Upload or paste a UTF-8 Markdown or text brief that explains the product and its dependencies.",
        title: "Add a project brief",
      },
      {
        body: "Consera extracts capabilities, providers, constraints, and monitored topics into a structured draft.",
        title: "Review the profile",
      },
      {
        body: "Approve the draft to create a versioned active profile. Monitoring begins only after this review.",
        title: "Begin monitoring",
      },
    ],
    workflow: [
      { body: "Markdown or text", title: "Project brief" },
      { body: "Structured draft", title: "Profile extraction" },
      { body: "You confirm the facts", title: "Human review" },
      { body: "Immutable active version", title: "Monitoring context" },
    ],
  },
  intelligence: {
    description:
      "Inspect incoming signals, run a focused scan, and open complete consequence dossiers.",
    label: "Intelligence",
    tour: [
      {
        body: "Choose an active project and one dependency, then request a focused Hacker News scan on demand.",
        title: "Run a focused scan",
      },
      {
        body: "Signal radar shows source activity and whether each item was dismissed, selected, or analyzed.",
        title: "Inspect the filtration path",
      },
      {
        body: "Open a published dossier for scores, evidence, uncertainty, recommended action, and executable follow-through.",
        title: "Act on a consequence",
      },
    ],
    workflow: [
      { body: "Daily or on-demand Hacker News intake", title: "Signal scan" },
      { body: "Rules match news to project dependencies", title: "Candidate gate" },
      { body: "Source text becomes verifiable citations", title: "Evidence selection" },
      { body: "Cortex checks the project-specific impact", title: "Deep analysis" },
      { body: "Scores, evidence, and one next action", title: "Published dossier" },
    ],
  },
  alerts: {
    description: "Understand why Consera sent an email or deliberately stayed quiet.",
    label: "Alerts",
    tour: [
      {
        body: "Sent decisions crossed the relevance, materiality, confidence, and actionability gates.",
        title: "Review interruptions",
      },
      {
        body: "Suppressed rows preserve the exact reason Consera chose not to interrupt anyone.",
        title: "Audit the silence",
      },
      {
        body: "Use the filters to compare sent and suppressed outcomes without losing the complete ledger.",
        title: "Filter the decision history",
      },
    ],
    workflow: [
      { body: "Published consequence", title: "Verdict" },
      { body: "Thresholds checked", title: "Policy gate" },
      { body: "Repeats stay quiet", title: "Dedupe" },
      { body: "Email or suppression", title: "Decision" },
      { body: "Outcome recorded", title: "Audit trail" },
    ],
  },
  ask: {
    description:
      "Ask project-specific questions and trace every external claim to stored evidence.",
    label: "Ask Consera",
    tour: [
      {
        body: "Select the project whose reviewed profile should define the question's context.",
        title: "Choose project context",
      },
      {
        body: "Ask about providers, dependencies, opportunities, threats, or a recent alert decision.",
        title: "Ask a focused question",
      },
      {
        body: "Read the answer beside its confidence, suggested action, and numbered source evidence.",
        title: "Trace the answer",
      },
      {
        body: "Continue from a specific answer when you need a narrower evidence-scoped follow-up.",
        title: "Go deeper",
      },
    ],
    workflow: [
      { body: "Project-scoped prompt", title: "Question" },
      { body: "Snowflake secure views", title: "Retrieval" },
      { body: "Bounded synthesis", title: "Cortex" },
      { body: "Unsupported claims removed", title: "Evidence gate" },
      { body: "Answer with citations", title: "Response" },
    ],
  },
};

type GuidanceAnswer = Readonly<{
  area: GuideArea;
  answer: string;
  label: string;
}>;

const answers: readonly (GuidanceAnswer & { keywords: readonly string[] })[] = [
  {
    answer:
      "Open Projects, choose Add project, and upload or paste a Markdown brief. Review the extracted profile before you approve monitoring.",
    area: "projects",
    keywords: ["add", "create", "markdown", "project", "readme", "upload"],
    label: "Open Projects",
  },
  {
    answer:
      "Open Intelligence, choose an active project and one dependency, then select Check for new signals. The request is queued once and stays within the scan limits.",
    area: "intelligence",
    keywords: ["dependency", "live", "manual", "run", "scan", "signal"],
    label: "Open Intelligence",
  },
  {
    answer:
      "A dossier explains what changed, why it matters to one project, what evidence supports it, what remains uncertain, and what action is available.",
    area: "intelligence",
    keywords: ["consequence", "dossier", "evidence", "verdict"],
    label: "View dossiers",
  },
  {
    answer:
      "Alerts records both interruptions and silence. Open a row to see whether email was sent or which policy, dedupe, or relevance rule suppressed it.",
    area: "alerts",
    keywords: ["alert", "email", "quiet", "suppressed", "why"],
    label: "Open Alerts",
  },
  {
    answer:
      "Ask Consera retrieves project facts and published verdict evidence from Snowflake. Cortex helps synthesize an answer, but citations and deterministic checks control what is shown.",
    area: "ask",
    keywords: ["ask", "chat", "cortex", "question", "snowflake"],
    label: "Open cited Ask",
  },
  {
    answer:
      "The Overview shows the complete attention funnel, the highest priority consequence, and the protected daily AI allowance before operational activity details.",
    area: "overview",
    keywords: ["ai budget", "credits", "dashboard", "overview", "summary"],
    label: "Open Overview",
  },
];

export function findGuidanceAnswer(question: string): GuidanceAnswer {
  const normalized = question.toLowerCase();
  const ranked = answers
    .map((candidate) => ({
      candidate,
      score: candidate.keywords.filter((keyword) => normalized.includes(keyword)).length,
    }))
    .sort((left, right) => right.score - left.score);

  if (ranked[0]?.score) return ranked[0].candidate;
  return {
    answer:
      "I can explain projects, focused scans, dossiers, alerts, AI budget, or cited questions. Choose the current page guide for a short visual walkthrough.",
    area: "overview",
    label: "Open the page guide",
  };
}
