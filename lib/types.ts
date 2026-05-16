export type PacingRating = "too-fast" | "good" | "too-slow" | "uneven";

export type Improvement = {
  issue: string;
  why: string;
  betterExample: string;
};

export type Feedback = {
  /**
   * Optional: only populated for single-turn results. Multi-turn summaries
   * omit this because the user's transcripts already live in the chat history.
   */
  transcript?: string;
  overallScore: number;
  oneLineVerdict: string;
  strengths: string[];
  improvements: Improvement[];
  pacing: { rating: PacingRating; note: string };
  suggestedFollowUp: string;
};

export type Scenario = {
  sceneDescription: string;
  openingLine: string;
};
