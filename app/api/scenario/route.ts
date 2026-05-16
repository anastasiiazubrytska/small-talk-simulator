import { NextResponse } from "next/server";
import { genai, MODEL_ID, safeJsonParse } from "@/lib/gemini";
import { getContext } from "@/lib/contexts";
import { getPersona } from "@/lib/personas";
import { LOCALE_FULL_NAMES, isLocale, DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

export const runtime = "nodejs";

type RequestBody = {
  kind: "preset" | "random" | "custom" | "persona";
  contextId?: string;
  customDescription?: string;
  personaId?: string;
  locale?: Locale;
};

type ScenarioResponse = {
  sceneDescription: string;
  openingLine: string;
  // For random/custom only — the API also returns a usable scene block so /api/analyze can re-use it.
  scene?: {
    setting: string;
    partnerRole: string;
    goal: string;
  };
  // UI metadata.
  title?: string;
  emoji?: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RequestBody;
    const locale: Locale = isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
    const localeName = LOCALE_FULL_NAMES[locale];

    if (body.kind === "preset") {
      return handlePreset(body.contextId, locale, localeName);
    }
    if (body.kind === "random") {
      return handleRandom(locale, localeName);
    }
    if (body.kind === "custom") {
      return handleCustom(body.customDescription, locale, localeName);
    }
    if (body.kind === "persona") {
      return handlePersona(body.personaId, locale, localeName);
    }
    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/scenario]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function handlePreset(
  contextId: string | undefined,
  locale: Locale,
  localeName: string
) {
  if (!contextId) {
    return NextResponse.json({ error: "Missing contextId" }, { status: 400 });
  }
  const context = getContext(contextId);
  if (!context) {
    return NextResponse.json({ error: "Unknown context" }, { status: 400 });
  }

  const prompt = `You are setting up a small talk practice scenario.

CONTEXT (described in English for you, the AI; the user practices in ${localeName}):
- Setting: ${context.setting}
- Your role (you are the one who speaks first): ${context.partnerRole}
- The learner's goal: ${context.goal}

Generate ONE opening line that you (the partner) say to the learner to START the small talk. The learner will then respond out loud.

Rules:
- Write the opening line in ${localeName}. It must sound like something a native ${localeName} speaker would actually say in this situation.
- 1-2 sentences max.
- Include a small hook the learner can latch onto.
- Avoid tired clichés.
- Match the tone of the setting.

Also write a one-sentence scene description in ${localeName} (what's happening right now).

Return STRICT JSON only, no markdown:
{
  "sceneDescription": "one short sentence in ${localeName}",
  "openingLine": "the exact line you say to the learner, in ${localeName}"
}`;

  const result = await genai.models.generateContent({
    model: MODEL_ID,
    contents: prompt,
    config: { responseMimeType: "application/json", temperature: 0.9 },
  });

  const parsed = safeJsonParse<ScenarioResponse>(result.text ?? "{}");

  return NextResponse.json({
    kind: "preset",
    contextId,
    sceneDescription: parsed.sceneDescription,
    openingLine: parsed.openingLine,
    title: context.title[locale],
    emoji: context.emoji,
    scene: {
      setting: context.setting,
      partnerRole: context.partnerRole,
      goal: context.goal,
    },
  });
}

async function handleRandom(locale: Locale, localeName: string) {
  const prompt = `Invent a fresh, realistic small talk scenario for the learner to practice. Be creative — pick a specific everyday situation that isn't clichéd.

The learner practices in ${localeName}.

Generate:
1. A scene the AI can use to play a persona (in English, for AI consumption).
2. A short localized title and emoji for the scenario card.
3. The opening line the AI persona says first, in ${localeName}.

Return STRICT JSON only, no markdown:
{
  "title": "very short scenario title in ${localeName} (under 40 chars)",
  "emoji": "one emoji that fits",
  "scene": {
    "setting": "2-3 English sentences describing where you are and what just happened",
    "partnerRole": "one English sentence describing who you are in this scene (the AI persona who speaks first)",
    "goal": "one English sentence describing what the learner is trying to achieve"
  },
  "sceneDescription": "one short ${localeName} sentence describing what's happening right now",
  "openingLine": "the exact line the AI persona says to the learner, in ${localeName}"
}`;

  const result = await genai.models.generateContent({
    model: MODEL_ID,
    contents: prompt,
    config: { responseMimeType: "application/json", temperature: 1.0 },
  });

  const parsed = safeJsonParse<ScenarioResponse>(result.text ?? "{}");
  return NextResponse.json({ kind: "random", ...parsed });
}

async function handlePersona(
  personaId: string | undefined,
  locale: Locale,
  localeName: string
) {
  if (!personaId) {
    return NextResponse.json({ error: "Missing personaId" }, { status: 400 });
  }
  const persona = getPersona(personaId);
  if (!persona) {
    return NextResponse.json({ error: "Unknown persona" }, { status: 400 });
  }

  const prompt = `You are setting up a small talk practice with a specific persona.

PERSONA YOU PLAY:
- Personality: ${persona.personality}
- Typical setting where this kind of person is encountered: ${persona.typicalSetting}

LANGUAGE: All output text must be in ${localeName}.

Generate:
1. sceneDescription — one short ${localeName} sentence describing one concrete instance of the typical setting (pick one variation, make it specific, what's happening right now).
2. openingLine — 1-2 ${localeName} sentences that you (the persona) say first. The voice MUST match the persona's personality (sunny vs. dry/cynical vs. terse silent vs. cautious introvert vs. checking-the-time busy vs. ...). The line must sound like a real native ${localeName} speaker would actually say it in this setting.

Return STRICT JSON only, no markdown:
{
  "sceneDescription": "...",
  "openingLine": "..."
}`;

  const result = await genai.models.generateContent({
    model: MODEL_ID,
    contents: prompt,
    config: { responseMimeType: "application/json", temperature: 0.9 },
  });

  const parsed = safeJsonParse<ScenarioResponse>(result.text ?? "{}");

  return NextResponse.json({
    kind: "persona",
    personaId,
    sceneDescription: parsed.sceneDescription,
    openingLine: parsed.openingLine,
    title: persona.title[locale],
    emoji: persona.emoji,
    scene: {
      setting: `${persona.typicalSetting} You have just crossed paths.`,
      partnerRole: persona.personality,
      goal: "Have a natural small talk that fits this kind of person.",
    },
  });
}

async function handleCustom(
  description: string | undefined,
  locale: Locale,
  localeName: string
) {
  const desc = (description ?? "").trim();
  if (desc.length < 10) {
    return NextResponse.json(
      { error: "Custom description is too short" },
      { status: 400 }
    );
  }
  if (desc.length > 1000) {
    return NextResponse.json(
      { error: "Custom description is too long (max 1000 chars)" },
      { status: 400 }
    );
  }

  const prompt = `The learner described a small talk scenario they want to practice. Turn it into a usable scene.

LEARNER'S DESCRIPTION (might be in any language):
"""
${desc}
"""

The learner practices in ${localeName}.

Your job:
1. Figure out who the learner is meeting, where, and what's happening right now.
2. Decide what role you (the AI) play — you are the OTHER person, not the learner.
3. Produce a natural opening line in ${localeName} that you say first to the learner.

Return STRICT JSON only, no markdown:
{
  "title": "short scenario title in ${localeName} (under 40 chars)",
  "emoji": "one emoji that fits",
  "scene": {
    "setting": "2-3 English sentences describing where you are and what's happening",
    "partnerRole": "one English sentence describing who you (the AI) are",
    "goal": "one English sentence describing what the learner is trying to achieve"
  },
  "sceneDescription": "one short ${localeName} sentence describing what's happening right now",
  "openingLine": "the exact line you (the AI) say to the learner, in ${localeName}"
}`;

  const result = await genai.models.generateContent({
    model: MODEL_ID,
    contents: prompt,
    config: { responseMimeType: "application/json", temperature: 0.85 },
  });

  const parsed = safeJsonParse<ScenarioResponse>(result.text ?? "{}");
  return NextResponse.json({ kind: "custom", ...parsed });
}
