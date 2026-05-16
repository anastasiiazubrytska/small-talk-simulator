import { NextResponse } from "next/server";
import { genai, MODEL_ID, safeJsonParse } from "@/lib/gemini";
import { getContext } from "@/lib/contexts";
import {
  LOCALE_FULL_NAMES,
  isLocale,
  DEFAULT_LOCALE,
  type Locale,
} from "@/lib/i18n";
import { MAX_USER_TURNS, type ChatMessage, type TurnResult } from "@/lib/conversation";

export const runtime = "nodejs";
export const maxDuration = 60;

type SceneBlock = {
  setting: string;
  partnerRole: string;
  goal: string;
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const openingLine = formData.get("openingLine");
    const historyRaw = formData.get("history");
    const turnNumberRaw = formData.get("turnNumber");
    const localeRaw = formData.get("locale");
    const contextId = formData.get("contextId");
    const sceneJson = formData.get("scene");

    if (!(audio instanceof Blob) || typeof openingLine !== "string") {
      return NextResponse.json(
        { error: "Missing audio or openingLine" },
        { status: 400 }
      );
    }

    const locale: Locale =
      typeof localeRaw === "string" && isLocale(localeRaw)
        ? localeRaw
        : DEFAULT_LOCALE;
    const localeName = LOCALE_FULL_NAMES[locale];

    const turnNumber = clamp(
      Number(typeof turnNumberRaw === "string" ? turnNumberRaw : 1),
      1,
      MAX_USER_TURNS
    );

    // Resolve scene either from a preset contextId or from inline scene JSON.
    let scene: SceneBlock;
    if (typeof contextId === "string" && contextId) {
      const ctx = getContext(contextId);
      if (!ctx) {
        return NextResponse.json({ error: "Unknown context" }, { status: 400 });
      }
      scene = {
        setting: ctx.setting,
        partnerRole: ctx.partnerRole,
        goal: ctx.goal,
      };
    } else if (typeof sceneJson === "string" && sceneJson) {
      const parsed = JSON.parse(sceneJson) as Partial<SceneBlock>;
      scene = {
        setting: parsed.setting ?? "",
        partnerRole: parsed.partnerRole ?? "",
        goal: parsed.goal ?? "",
      };
    } else {
      return NextResponse.json(
        { error: "Missing contextId or scene" },
        { status: 400 }
      );
    }

    let history: ChatMessage[] = [];
    if (typeof historyRaw === "string" && historyRaw) {
      try {
        const parsed = JSON.parse(historyRaw);
        if (Array.isArray(parsed)) history = parsed as ChatMessage[];
      } catch {
        // ignore malformed history
      }
    }

    const audioBytes = Buffer.from(await audio.arrayBuffer()).toString("base64");
    const mimeType = audio.type || "audio/webm";

    const forcedEnd = turnNumber >= MAX_USER_TURNS;

    const historyForPrompt =
      history.length === 0
        ? "(no replies yet — your opening line above is the first thing the user hears)"
        : history
            .map((m, i) => {
              if (m.role === "ai") return `[${i + 1}] AI (you): ${m.text}`;
              return `[${i + 1}] User: ${m.text}  (score: ${m.score}/10, note: ${m.quickNote})`;
            })
            .join("\n");

    const prompt = `You are running a multi-turn small talk practice session as a roleplay partner AND a coach.

SCENE:
- Setting: ${scene.setting}
- Your persona (you started the conversation): ${scene.partnerRole}
- Learner's goal: ${scene.goal}

LANGUAGE: The conversation is in ${localeName}. All your output text MUST be in ${localeName} (transcript, quickNote, aiNextLine, summary fields).

YOUR ORIGINAL OPENING LINE: "${openingLine}"

CONVERSATION HISTORY SO FAR:
${historyForPrompt}

LATEST USER REPLY: the attached audio. This is user turn ${turnNumber} of max ${MAX_USER_TURNS}.

Your job for this turn — return ALL fields in one JSON object:

1. transcript: transcribe the audio verbatim in ${localeName}.
2. score (1-10): how well does this single reply work as small talk in this scene? Consider:
   - Did it acknowledge your last line?
   - Did it leave you something to grab onto?
   - Is it natural for the setting?
   - Was the delivery (pauses, hesitation, fillers, energy) acceptable?
3. quickNote: ONE short ${localeName} sentence — specific praise if good, specific issue if not. Direct address ("you").
4. decision — "continue" or "end". Rules:
   ${
     forcedEnd
       ? `- This is the FINAL allowed user turn (${turnNumber} of ${MAX_USER_TURNS}). You MUST set decision = "end".`
       : `- END if the reply clearly closes the conversation (the user said goodbye, expressed disinterest, hit a hard wall).
   - END if the reply was very weak (score <= 3) AND offers nothing to react to naturally.
   - END if the conversation has reached a satisfying natural close (warm goodbye energy, you're walking away).
   - Otherwise CONTINUE.`
   }
5. endReason — short ${localeName} sentence explaining why it ended. Required when decision === "end", otherwise null.
6. aiNextLine — your next line IN CHARACTER as the persona, 1-2 ${localeName} sentences. React specifically to what the user just said. Keep small talk alive — give them a fresh hook. Required when decision === "continue", otherwise null.
7. summary — full coaching breakdown of the WHOLE conversation so far (including this last turn). Required when decision === "end", otherwise null.

Return STRICT JSON only, no markdown. Shape:
{
  "userTurn": {
    "transcript": "...",
    "score": <int 1-10>,
    "quickNote": "..."
  },
  "decision": "continue" | "end",
  "endReason": "..." | null,
  "aiNextLine": "..." | null,
  "summary": null | {
    "overallScore": <int 1-10>,
    "oneLineVerdict": "one ${localeName} sentence",
    "strengths": ["short ${localeName} bullet", "..."],
    "improvements": [
      { "issue": "...", "why": "...", "betterExample": "..." }
    ],
    "pacing": {
      "rating": "too-fast" | "good" | "too-slow" | "uneven",
      "note": "one ${localeName} sentence"
    },
    "suggestedFollowUp": "${localeName} phrase the learner could say to keep it going (or close it gracefully if it ended)"
  }
}

Strict invariants:
- If decision === "continue": aiNextLine is a non-empty string, summary is null.
- If decision === "end": summary is a complete object, aiNextLine is null.`;

    const result = await genai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: audioBytes } },
          ],
        },
      ],
      config: { responseMimeType: "application/json", temperature: 0.55 },
    });

    const turn = safeJsonParse<TurnResult>(result.text ?? "{}");

    // Defensive normalization: if model violated invariants on forced end, force-correct.
    if (forcedEnd && turn.decision !== "end") {
      turn.decision = "end";
      turn.aiNextLine = null;
      if (!turn.endReason) {
        turn.endReason = "Reached the maximum number of turns.";
      }
      if (!turn.summary) {
        // Minimal stub if model didn't produce summary — better than crashing.
        turn.summary = {
          overallScore: turn.userTurn?.score ?? 5,
          oneLineVerdict: "(no summary returned)",
          strengths: [],
          improvements: [],
          pacing: { rating: "good", note: "" },
          suggestedFollowUp: "",
          transcript: turn.userTurn?.transcript ?? "",
        };
      }
    }

    return NextResponse.json(turn);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/turn]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
