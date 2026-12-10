export type Severity = "high" | "medium" | "low";

export type Flag = {
  title: string; // e.g. "Auto-renewal"
  severity: Severity;
  explanation: string; // why it matters, 1 sentence
  quote: string; // the exact clause text
};

export type Review = {
  summary: string;
  flags: Flag[];
};
