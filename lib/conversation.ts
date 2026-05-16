import type { Feedback } from "./types";

export const MAX_USER_TURNS = 4;

export type ChatMessage =
  | { role: "ai"; text: string }
  | { role: "user"; text: string; score: number; quickNote: string };

export type TurnResult = {
  userTurn: {
    transcript: string;
    score: number;
    quickNote: string;
  };
  decision: "continue" | "end";
  /** Localized one-liner explaining why the AI ended the conversation. */
  endReason: string | null;
  /** AI persona's next line; present iff decision === "continue". */
  aiNextLine: string | null;
  /** Full conversation summary; present iff decision === "end". */
  summary: Feedback | null;
};

/**
 * Returns true when the user's turn passed and the round counter should advance.
 * (Always true for now — kept as a function so we can change scoring policy later.)
 */
export function turnCounts(_msg: ChatMessage): boolean {
  return true;
}

export function countUserTurns(messages: ChatMessage[]): number {
  return messages.filter((m) => m.role === "user").length;
}
