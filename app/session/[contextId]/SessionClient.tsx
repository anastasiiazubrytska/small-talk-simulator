"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { SpeakButton } from "@/components/SpeakButton";
import { useProfile, type AddRecordResult } from "@/components/ProfileProvider";
import { achievementTitle } from "@/lib/achievements-i18n";
import { ACHIEVEMENTS } from "@/lib/profile";
import { getContext } from "@/lib/contexts";
import { getPersona } from "@/lib/personas";
import {
  MAX_USER_TURNS,
  countUserTurns,
  type ChatMessage,
  type TurnResult,
} from "@/lib/conversation";
import { pacingLabel } from "@/lib/translations";
import type { Feedback } from "@/lib/types";

type Mode = "preset" | "random" | "custom" | "persona";

type Props = {
  mode: Mode;
  contextId?: string;
  customDescription?: string;
  personaId?: string;
};

type Phase =
  | "loading-scenario"
  | "idle"
  | "recording"
  | "recorded"
  | "thinking"
  | "finished"
  | "error";

type ScenarioInfo = {
  title: string;
  emoji: string;
  sceneDescription: string;
  openingLine: string;
  contextId?: string;
  scene?: { setting: string; partnerRole: string; goal: string };
};

export function SessionClient({ mode, contextId, customDescription, personaId }: Props) {
  const { locale, t } = useLocale();
  const { addRecord } = useProfile();
  const [phase, setPhase] = useState<Phase>("loading-scenario");
  const [scenario, setScenario] = useState<ScenarioInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [finalFeedback, setFinalFeedback] = useState<Feedback | null>(null);
  const [endReason, setEndReason] = useState<string | null>(null);
  const [earnResult, setEarnResult] = useState<AddRecordResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const userTurnsDone = countUserTurns(messages);
  const turnIndicator = t("chatTurnIndicator")
    .replace("{n}", String(Math.min(userTurnsDone + 1, MAX_USER_TURNS)))
    .replace("{max}", String(MAX_USER_TURNS));

  const audioUrl = useMemo(
    () => (audioBlob ? URL.createObjectURL(audioBlob) : null),
    [audioBlob]
  );
  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, phase, finalFeedback]);

  useEffect(() => {
    let cancelled = false;
    setPhase("loading-scenario");
    setMessages([]);
    setAudioBlob(null);
    setFinalFeedback(null);
    setEndReason(null);

    (async () => {
      try {
        const body =
          mode === "preset"
            ? { kind: "preset", contextId, locale }
            : mode === "random"
            ? { kind: "random", locale }
            : mode === "custom"
            ? { kind: "custom", customDescription, locale }
            : { kind: "persona", personaId, locale };

        const res = await fetch("/api/scenario", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error((await res.text()) || "Failed to generate scenario");
        const data = await res.json();
        if (cancelled) return;

        let title = data.title as string | undefined;
        let emoji = data.emoji as string | undefined;
        if (mode === "preset" && contextId) {
          const ctx = getContext(contextId);
          if (ctx) {
            title = ctx.title[locale];
            emoji = ctx.emoji;
          }
        } else if (mode === "persona" && personaId) {
          const persona = getPersona(personaId);
          if (persona) {
            title = persona.title[locale];
            emoji = persona.emoji;
          }
        }

        setScenario({
          title: title ?? "—",
          emoji: emoji ?? "💬",
          sceneDescription: data.sceneDescription,
          openingLine: data.openingLine,
          contextId: mode === "preset" ? contextId : undefined,
          scene: data.scene,
        });
        setMessages([{ role: "ai", text: data.openingLine }]);
        setPhase("idle");
      } catch (e) {
        if (cancelled) return;
        setErrorMsg(e instanceof Error ? e.message : "Error");
        setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, contextId, customDescription, personaId, locale]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickMimeType();
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || "audio/webm",
        });
        setAudioBlob(blob);
        stopStreamAndTimer();
        setPhase("recorded");
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(
        () => setRecordingSeconds((s) => s + 1),
        1000
      );
      setPhase("recording");
    } catch (e) {
      setErrorMsg(e instanceof Error ? `${t("micDenied")} (${e.message})` : t("micDenied"));
      setPhase("error");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
  }

  function stopStreamAndTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }

  async function sendTurn() {
    if (!audioBlob || !scenario) return;
    setPhase("thinking");
    try {
      const fd = new FormData();
      fd.append("audio", audioBlob, "response.webm");
      fd.append("openingLine", scenario.openingLine);
      fd.append("locale", locale);
      fd.append("turnNumber", String(userTurnsDone + 1));
      fd.append("history", JSON.stringify(messages));
      if (scenario.contextId) {
        fd.append("contextId", scenario.contextId);
      } else if (scenario.scene) {
        fd.append("scene", JSON.stringify(scenario.scene));
      }

      const res = await fetch("/api/turn", { method: "POST", body: fd });
      if (!res.ok) throw new Error((await res.text()).slice(0, 300) || "Turn failed");
      const data = (await res.json()) as TurnResult;

      const newMessages: ChatMessage[] = [
        ...messages,
        {
          role: "user",
          text: data.userTurn.transcript,
          score: data.userTurn.score,
          quickNote: data.userTurn.quickNote,
        },
      ];

      if (data.decision === "continue" && data.aiNextLine) {
        newMessages.push({ role: "ai", text: data.aiNextLine });
        setMessages(newMessages);
        setAudioBlob(null);
        setPhase("idle");
      } else {
        setMessages(newMessages);
        setFinalFeedback(data.summary);
        setEndReason(data.endReason);
        setAudioBlob(null);
        setPhase("finished");

        // Record the activity in the local profile.
        if (data.summary) {
          const slug =
            mode === "preset" && contextId
              ? contextId
              : mode === "persona" && personaId
              ? personaId
              : mode; // "random" or "custom"
          const result = addRecord({
            type: "session",
            slug,
            variant: mode,
            locale,
            score: data.summary.overallScore,
          });
          setEarnResult(result);
        }
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Turn failed");
      setPhase("error");
    }
  }

  function restartSession() {
    setMessages([]);
    setAudioBlob(null);
    setFinalFeedback(null);
    setEndReason(null);
    setEarnResult(null);
    setRecordingSeconds(0);
    setPhase("loading-scenario");
    refetchScenario();
  }

  function refetchScenario() {
    if (!scenario) return;
    (async () => {
      try {
        const body =
          mode === "preset"
            ? { kind: "preset", contextId, locale }
            : mode === "random"
            ? { kind: "random", locale }
            : mode === "custom"
            ? { kind: "custom", customDescription, locale }
            : { kind: "persona", personaId, locale };
        const res = await fetch("/api/scenario", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error((await res.text()) || "Failed");
        const data = await res.json();
        let title = data.title as string | undefined;
        let emoji = data.emoji as string | undefined;
        if (mode === "preset" && contextId) {
          const ctx = getContext(contextId);
          if (ctx) {
            title = ctx.title[locale];
            emoji = ctx.emoji;
          }
        } else if (mode === "persona" && personaId) {
          const persona = getPersona(personaId);
          if (persona) {
            title = persona.title[locale];
            emoji = persona.emoji;
          }
        }
        setScenario({
          title: title ?? "—",
          emoji: emoji ?? "💬",
          sceneDescription: data.sceneDescription,
          openingLine: data.openingLine,
          contextId: mode === "preset" ? contextId : undefined,
          scene: data.scene,
        });
        setMessages([{ role: "ai", text: data.openingLine }]);
        setPhase("idle");
      } catch (e) {
        setErrorMsg(e instanceof Error ? e.message : "Error");
        setPhase("error");
      }
    })();
  }

  useEffect(() => () => stopStreamAndTimer(), []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-40 pt-6 transition-colors sm:px-6 dark:bg-slate-950">
      <div className="mx-auto max-w-md sm:max-w-2xl">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400"
          >
            <span className="text-base">‹</span> {t("back")}
          </Link>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <LocaleSwitcher />
          </div>
        </div>

        {scenario && (
          <header className="mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {scenario.emoji} {scenario.title}
              </div>
              {phase !== "loading-scenario" && phase !== "finished" && (
                <div className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  {turnIndicator}
                </div>
              )}
            </div>
            <p className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs italic text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
              {scenario.sceneDescription}
            </p>
          </header>
        )}

        {phase === "loading-scenario" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
            {t("generatingScenario")}
          </div>
        )}

        {messages.length > 0 && (
          <section className="space-y-3">
            {messages.map((m, i) => (
              <ChatBubble key={i} message={m} />
            ))}
            {phase === "thinking" && <ThinkingBubble label={t("chatAiThinking")} />}
            <div ref={chatBottomRef} />
          </section>
        )}

        {phase === "finished" && finalFeedback && (
          <section className="mt-6 space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800/50 dark:bg-emerald-950/30">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t("chatSessionEnded")}
              </div>
              {endReason && (
                <p className="mt-1 text-sm leading-relaxed text-emerald-900 dark:text-emerald-200">
                  {endReason}
                </p>
              )}
            </div>
            {earnResult && <XpEarnedBlock result={earnResult} />}
            <FinalSummaryCard feedback={finalFeedback} onRestart={restartSession} />
          </section>
        )}

        {phase === "error" && (
          <div className="mt-6 w-full rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-300">
            <p className="font-semibold">{t("somethingWrong")}</p>
            <p className="mt-1 whitespace-pre-wrap break-words">{errorMsg}</p>
            <button
              type="button"
              onClick={restartSession}
              className="mt-3 rounded-full bg-red-500 px-4 py-2 text-xs font-semibold text-white"
            >
              {t("tryAgainShort")}
            </button>
          </div>
        )}
      </div>

      {(phase === "idle" || phase === "recording" || phase === "recorded") && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur transition-colors sm:px-6 dark:border-slate-700 dark:bg-slate-900/95">
          <div className="mx-auto flex max-w-md flex-col items-center gap-2 sm:max-w-2xl">
            {phase === "idle" && (
              <>
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex h-20 w-20 select-none items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl transition active:scale-95 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  aria-label={t("speakLabel")}
                >
                  <span className="text-sm font-semibold">{t("speakLabel")}</span>
                </button>
                <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                  {t("readyHint")}
                </p>
              </>
            )}
            {phase === "recording" && (
              <>
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex h-20 w-20 select-none items-center justify-center rounded-full bg-red-500 text-white shadow-xl transition active:scale-95 animate-pulse"
                  aria-label={t("stopLabel")}
                >
                  <span className="text-sm font-semibold">
                    {t("stopLabel")} · {recordingSeconds}s
                  </span>
                </button>
                <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                  {t("recordingHint")}
                </p>
              </>
            )}
            {phase === "recorded" && audioUrl && (
              <div className="w-full space-y-2">
                <audio src={audioUrl} controls className="w-full" />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAudioBlob(null);
                      setPhase("idle");
                    }}
                    className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 active:scale-95 dark:border-slate-600 dark:text-slate-200"
                  >
                    {t("reRecord")}
                  </button>
                  <button
                    type="button"
                    onClick={sendTurn}
                    className="flex-1 rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white active:scale-95 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    {t("analyze")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  if (message.role === "ai") {
    return (
      <div className="flex justify-start">
        <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-start gap-2">
            <p className="flex-1 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
              {message.text}
            </p>
            <SpeakButton
              text={message.text}
              labelPlay=""
              labelStop=""
              className="shrink-0 rounded-full border border-slate-200 bg-white p-1.5 text-xs text-slate-600 transition active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300"
            />
          </div>
        </div>
      </div>
    );
  }

  const good = message.score >= 6;
  const meh = message.score >= 4 && message.score < 6;
  const bubbleColor = good
    ? "bg-emerald-500 text-white dark:bg-emerald-600"
    : meh
    ? "bg-amber-400 text-slate-900 dark:bg-amber-500 dark:text-slate-950"
    : "bg-red-400 text-white dark:bg-red-500";
  const noteColor = good
    ? "text-emerald-700 dark:text-emerald-300"
    : meh
    ? "text-amber-700 dark:text-amber-300"
    : "text-red-700 dark:text-red-300";
  const icon = good ? "✓" : meh ? "○" : "✗";

  return (
    <div className="flex flex-col items-end">
      <div
        className={`max-w-[85%] rounded-2xl rounded-br-md p-3 shadow-sm ${bubbleColor}`}
      >
        <p className="text-sm leading-relaxed">{message.text}</p>
      </div>
      <div className={`mt-1 flex items-start gap-1.5 text-[11px] ${noteColor}`}>
        <span aria-hidden className="font-bold">
          {icon}
        </span>
        <span className="max-w-[85%] text-right leading-snug">
          {message.quickNote}{" "}
          <span className="opacity-60">· {message.score}/10</span>
        </span>
      </div>
    </div>
  );
}

function ThinkingBubble({ label }: { label: string }) {
  return (
    <div className="flex justify-start">
      <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500 dark:border-slate-600 dark:border-t-emerald-400" />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}

function FinalSummaryCard({
  feedback,
  onRestart,
}: {
  feedback: Feedback;
  onRestart: () => void;
}) {
  const { locale, t } = useLocale();
  const score = Math.max(0, Math.min(10, feedback.overallScore));
  const scoreColor =
    score >= 8
      ? "text-emerald-600 dark:text-emerald-400"
      : score >= 5
      ? "text-amber-600 dark:text-amber-400"
      : "text-red-600 dark:text-red-400";

  const fullFeedbackText = useMemo(() => {
    const parts: string[] = [feedback.oneLineVerdict];
    if (feedback.strengths?.length) {
      parts.push(`${t("strengths")}: ${feedback.strengths.join(". ")}`);
    }
    if (feedback.improvements?.length) {
      parts.push(
        `${t("improvements")}: ${feedback.improvements
          .map((i) => `${i.issue}. ${i.why} ${t("tryInstead")} ${i.betterExample}`)
          .join(" ")}`
      );
    }
    parts.push(`${t("pacingLabel")}: ${feedback.pacing.note}`);
    parts.push(`${t("howToContinue")}: ${feedback.suggestedFollowUp}`);
    return parts.join(". ");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback, locale]);

  return (
    <div className="space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {t("finalSummaryTitle")}
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800/50">
        <div className="flex items-baseline justify-between">
          <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("overallScore")}
          </div>
          <div className={`text-4xl font-bold ${scoreColor}`}>
            {score}
            <span className="text-base text-slate-400 dark:text-slate-500">/10</span>
          </div>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {feedback.oneLineVerdict}
        </p>
        <div className="mt-3 flex justify-end">
          <SpeakButton
            text={fullFeedbackText}
            labelPlay={t("listenFeedback")}
            labelStop={t("stopListening")}
          />
        </div>
      </div>

      {feedback.strengths?.length > 0 && (
        <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            {t("strengths")}
          </div>
          <ul className="mt-2 space-y-1">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="text-sm leading-relaxed text-emerald-900 dark:text-emerald-200">
                <span className="mr-1">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {feedback.improvements?.length > 0 && (
        <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            {t("improvements")}
          </div>
          <ul className="mt-2 space-y-4">
            {feedback.improvements.map((imp, i) => (
              <li key={i} className="text-sm text-amber-900 dark:text-amber-200">
                <p className="font-semibold">{imp.issue}</p>
                <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300/80">{imp.why}</p>
                <div className="mt-1 flex items-start gap-2">
                  <p className="flex-1 italic text-amber-950 dark:text-amber-100">
                    {t("tryInstead")} “{imp.betterExample}”
                  </p>
                  <SpeakButton
                    text={imp.betterExample}
                    labelPlay=""
                    labelStop=""
                    className="shrink-0 rounded-full border border-amber-300 bg-white p-1.5 text-xs text-amber-800 transition active:scale-95 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800/50">
        <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("pacingLabel")}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <span className="font-semibold">
            {pacingLabel(locale, feedback.pacing.rating)}
          </span>{" "}
          — {feedback.pacing.note}
        </p>
      </div>

      <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/30">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            {t("howToContinue")}
          </div>
          <SpeakButton
            text={feedback.suggestedFollowUp}
            labelPlay=""
            labelStop=""
            className="rounded-full border border-blue-200 bg-white p-1.5 text-xs text-blue-700 transition active:scale-95 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-200"
          />
        </div>
        <p className="mt-1 text-sm italic leading-relaxed text-blue-900 dark:text-blue-200">
          “{feedback.suggestedFollowUp}”
        </p>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white active:scale-95 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
      >
        {t("tryNewSession")}
      </button>
    </div>
  );
}

export function XpEarnedBlock({ result }: { result: AddRecordResult }) {
  const { locale, t } = useLocale();
  return (
    <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 dark:border-amber-800/50 dark:from-amber-950/30 dark:to-yellow-950/20">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          {t("xpEarnedLabel").replace("{n}", String(result.xpEarned))}
        </div>
        {result.leveledUp && (
          <div className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {t("leveledUpLabel").replace("{n}", String(result.newLevel))}
          </div>
        )}
      </div>
      {result.newAchievementIds.length > 0 && (
        <div className="mt-3 space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300/80">
            {t("newAchievementLabel")}
          </div>
          {result.newAchievementIds.map((id) => {
            const a = ACHIEVEMENTS.find((x) => x.id === id);
            return (
              <div key={id} className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-200">
                <span className="text-lg">{a?.emoji ?? "🏆"}</span>
                <span className="font-semibold">{achievementTitle(id, locale)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function pickMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return "";
}
