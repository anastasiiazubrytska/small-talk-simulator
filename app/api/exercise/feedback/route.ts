import { NextResponse } from "next/server";
import { genai, MODEL_ID, safeJsonParse } from "@/lib/gemini";
import { getExercise } from "@/lib/exercises";
import { LOCALE_FULL_NAMES, isLocale, DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

export type ExerciseFeedback = {
  transcript: string;
  score: number;
  verdict: string;
  whatWorked: string[];
  whatToFix: string[];
  betterExamples: string[];
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const exerciseId = formData.get("exerciseId");
    const sceneDescription = formData.get("sceneDescription");
    const aiSetupLine = formData.get("aiSetupLine");
    const task = formData.get("task");
    const localeRaw = formData.get("locale");

    if (!(audio instanceof Blob) || typeof exerciseId !== "string" || typeof task !== "string") {
      return NextResponse.json(
        { error: "Missing audio, exerciseId, or task" },
        { status: 400 }
      );
    }

    const exercise = getExercise(exerciseId);
    if (!exercise) {
      return NextResponse.json({ error: "Unknown exercise" }, { status: 400 });
    }

    const locale: Locale =
      typeof localeRaw === "string" && isLocale(localeRaw) ? localeRaw : DEFAULT_LOCALE;
    const localeName = LOCALE_FULL_NAMES[locale];

    const audioBytes = Buffer.from(await audio.arrayBuffer()).toString("base64");
    const mimeType = audio.type || "audio/webm";

    const prompt = `You are a strict small talk coach evaluating ONE specific micro-skill attempt by the learner.

SKILL UNDER TEST: ${exercise.skillFocus}

SCENE:
${typeof sceneDescription === "string" ? `- Scene: ${sceneDescription}` : ""}
${typeof aiSetupLine === "string" && aiSetupLine ? `- The OTHER person said: "${aiSetupLine}"` : ""}
- The learner's task: ${task}

The audio attached is the learner's ${localeName} response. Their entire job is to perform THIS SPECIFIC SKILL well in this scene.

Coach in ${localeName}. Be direct and concrete — don't praise empty effort, don't punish small slips. Focus on the skill in question. ALL feedback fields must be in ${localeName}.

Evaluate:
1. transcript: verbatim ${localeName} transcription of the audio.
2. score (1-10): how well did the learner perform THE SPECIFIC SKILL? Score reflects skill execution, not just general politeness.
3. verdict: one short ${localeName} sentence summing up the attempt.
4. whatWorked: 1-2 short ${localeName} bullets. Specific. If genuinely nothing worked, return an empty array — don't fabricate praise.
5. whatToFix: 1-2 short ${localeName} bullets. Specific to this skill, concrete enough to act on.
6. betterExamples: 2-3 alternative ${localeName} phrases the learner could have said to nail this skill. Each one must clearly demonstrate the skill better than what they did.

Return STRICT JSON only, no markdown:
{
  "transcript": "...",
  "score": <int 1-10>,
  "verdict": "...",
  "whatWorked": ["..."],
  "whatToFix": ["..."],
  "betterExamples": ["...", "...", "..."]
}`;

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
      config: { responseMimeType: "application/json", temperature: 0.4 },
    });

    const feedback = safeJsonParse<ExerciseFeedback>(result.text ?? "{}");
    return NextResponse.json({ feedback });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/exercise/feedback]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
