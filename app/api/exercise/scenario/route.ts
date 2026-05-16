import { NextResponse } from "next/server";
import { genai, MODEL_ID, safeJsonParse } from "@/lib/gemini";
import { getExercise } from "@/lib/exercises";
import { LOCALE_FULL_NAMES, isLocale, DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

export const runtime = "nodejs";

type RequestBody = {
  exerciseId: string;
  locale?: Locale;
};

type ScenarioResponse = {
  sceneDescription: string;
  aiSetupLine: string | null;
  task: string;
};

export async function POST(req: Request) {
  try {
    const { exerciseId, locale: rawLocale } = (await req.json()) as RequestBody;
    if (!exerciseId) {
      return NextResponse.json({ error: "Missing exerciseId" }, { status: 400 });
    }
    const exercise = getExercise(exerciseId);
    if (!exercise) {
      return NextResponse.json({ error: "Unknown exercise" }, { status: 400 });
    }

    const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
    const localeName = LOCALE_FULL_NAMES[locale];

    const prompt = `You are creating a micro-exercise for small talk practice. The learner will get one short scene and attempt the skill once, then receive focused feedback.

SKILL TO TEST: ${exercise.skillFocus}

HOW TO INVENT THE SCENE: ${exercise.scenePromptHint}

LANGUAGE: All localized text must be in ${localeName}.

Generate:
1. sceneDescription — 1-2 ${localeName} sentences setting the scene visually (where they are, who's there, what just happened or is happening right now). Concrete and grounded — no abstractions.
2. aiSetupLine — ${
      exercise.needsAiSetup
        ? `A single ${localeName} utterance from the OTHER person that the learner must react to. Specific, hookable, natural.`
        : "Set this to null — the learner speaks first, no AI line."
    }
3. task — ONE short ${localeName} sentence telling the learner what they need to do right now. Direct, second person ("you").

Return STRICT JSON only, no markdown:
{
  "sceneDescription": "...",
  "aiSetupLine": ${exercise.needsAiSetup ? '"..."' : "null"},
  "task": "..."
}`;

    const result = await genai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: { responseMimeType: "application/json", temperature: 0.95 },
    });

    const parsed = safeJsonParse<ScenarioResponse>(result.text ?? "{}");

    return NextResponse.json({
      exerciseId,
      sceneDescription: parsed.sceneDescription,
      aiSetupLine: exercise.needsAiSetup ? parsed.aiSetupLine ?? null : null,
      task: parsed.task,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/exercise/scenario]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
