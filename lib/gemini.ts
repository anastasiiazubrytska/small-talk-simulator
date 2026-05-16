import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  // Will surface at request time with a clearer message than a silent 500.
  console.warn("[gemini] GEMINI_API_KEY is not set. Add it to .env.local.");
}

export const genai = new GoogleGenAI({ apiKey: apiKey ?? "" });

// Gemini 2.5 Flash supports text + audio multimodal input and is fast enough for an interactive UX.
export const MODEL_ID = "gemini-2.5-flash";

// Strips ```json fences if the model ever wraps output despite responseMimeType.
export function safeJsonParse<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as T;
}
