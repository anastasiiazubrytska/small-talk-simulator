"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { SpeakButton } from "@/components/SpeakButton";
import { useProfile, type AddRecordResult } from "@/components/ProfileProvider";
import { XpEarnedBlock } from "@/app/session/[contextId]/SessionClient";
import { getExercise } from "@/lib/exercises";
import type { ExerciseFeedback } from "@/app/api/exercise/feedback/route";

type Phase =
  | "loading-scenario"
  | "idle"
  | "recording"
  | "recorded"
  | "thinking"
  | "feedback"
  | "error";

type ScenarioInfo = {
  sceneDescription: string;
  aiSetupLine: string | null;
  task: string;
};

export function ExerciseClient({ exerciseId }: { exerciseId: string }) {
  const { locale, t } = useLocale();
  const { addRecord } = useProfile();
  const exercise = getExercise(exerciseId);
  const [phase, setPhase] = useState<Phase>("loading-scenario");
  const [scenario, setScenario] = useState<ScenarioInfo | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [feedback, setFeedback] = useState<ExerciseFeedback | null>(null);
  const [earnResult, setEarnResult] = useState<AddRecordResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const audioUrl = useMemo(
    () => (audioBlob ? URL.createObjectURL(audioBlob) : null),
    [audioBlob]
  );
  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  useEffect(() => {
    fetchScenario();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId, locale]);

  async function fetchScenario() {
    setPhase("loading-scenario");
    setScenario(null);
    setAudioBlob(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/exercise/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exerciseId, locale }),
      });
      if (!res.ok) throw new Error((await res.text()) || "Failed");
      const data = (await res.json()) as ScenarioInfo;
      setScenario(data);
      setPhase("idle");
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Error");
      setPhase("error");
    }
  }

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
      setErrorMsg(
        e instanceof Error ? `${t("micDenied")} (${e.message})` : t("micDenied")
      );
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

  async function analyze() {
    if (!audioBlob || !scenario) return;
    setPhase("thinking");
    try {
      const fd = new FormData();
      fd.append("audio", audioBlob, "attempt.webm");
      fd.append("exerciseId", exerciseId);
      fd.append("locale", locale);
      fd.append("sceneDescription", scenario.sceneDescription);
      fd.append("task", scenario.task);
      if (scenario.aiSetupLine) fd.append("aiSetupLine", scenario.aiSetupLine);

      const res = await fetch("/api/exercise/feedback", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error((await res.text()).slice(0, 300));
      const data = (await res.json()) as { feedback: ExerciseFeedback };
      setFeedback(data.feedback);
      setPhase("feedback");

      const result = addRecord({
        type: "exercise",
        slug: exerciseId,
        locale,
        score: data.feedback.score,
      });
      setEarnResult(result);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Analysis failed");
      setPhase("error");
    }
  }

  function retry() {
    setAudioBlob(null);
    setFeedback(null);
    setEarnResult(null);
    setRecordingSeconds(0);
    setPhase("idle");
  }

  useEffect(() => () => stopStreamAndTimer(), []);

  if (!exercise) return null;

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

        <header className="mb-5">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {exercise.emoji} {exercise.title[locale]}
          </div>
          <h1 className="mt-1 text-xl font-semibold text-slate-900 sm:text-2xl dark:text-slate-50">
            {exercise.shortDescription[locale]}
          </h1>
        </header>

        {phase === "loading-scenario" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
            {t("generatingScenario")}
          </div>
        )}

        {scenario && phase !== "loading-scenario" && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t("exerciseSceneLabel")}
              </div>
              <p className="mt-1 text-sm leading-relaxed italic text-slate-700 dark:text-slate-300">
                {scenario.sceneDescription}
              </p>
              {scenario.aiSetupLine && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
                  <p className="flex-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                    “{scenario.aiSetupLine}”
                  </p>
                  <SpeakButton
                    text={scenario.aiSetupLine}
                    labelPlay=""
                    labelStop=""
                    className="shrink-0 rounded-full border border-slate-200 bg-white p-1.5 text-xs text-slate-600 transition active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t("exerciseTaskLabel")}
              </div>
              <p className="mt-1 text-base font-semibold leading-relaxed text-emerald-950 dark:text-emerald-100">
                {scenario.task}
              </p>
            </div>
          </div>
        )}

        {phase === "thinking" && (
          <div className="mt-6 flex flex-col items-center gap-3 py-6">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500 dark:border-slate-700 dark:border-t-emerald-400" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("analyzing")}
            </p>
          </div>
        )}

        {phase === "feedback" && feedback && (
          <>
            {earnResult && (
              <div className="mt-6">
                <XpEarnedBlock result={earnResult} />
              </div>
            )}
            <FeedbackBlock feedback={feedback} onRetry={retry} onNewVariation={fetchScenario} />
          </>
        )}

        {phase === "error" && (
          <div className="mt-6 w-full rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-300">
            <p className="font-semibold">{t("somethingWrong")}</p>
            <p className="mt-1 whitespace-pre-wrap break-words">{errorMsg}</p>
            <button
              type="button"
              onClick={fetchScenario}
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
                    onClick={retry}
                    className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 active:scale-95 dark:border-slate-600 dark:text-slate-200"
                  >
                    {t("reRecord")}
                  </button>
                  <button
                    type="button"
                    onClick={analyze}
                    className="flex-1 rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white active:scale-95 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    {t("exerciseAnalyzeLabel")}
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

function FeedbackBlock({
  feedback,
  onRetry,
  onNewVariation,
}: {
  feedback: ExerciseFeedback;
  onRetry: () => void;
  onNewVariation: () => void;
}) {
  const { t } = useLocale();
  const score = Math.max(0, Math.min(10, feedback.score));
  const scoreColor =
    score >= 8
      ? "text-emerald-600 dark:text-emerald-400"
      : score >= 5
      ? "text-amber-600 dark:text-amber-400"
      : "text-red-600 dark:text-red-400";

  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800/50">
        <div className="flex items-baseline justify-between">
          <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("exerciseScoreLabel")}
          </div>
          <div className={`text-4xl font-bold ${scoreColor}`}>
            {score}
            <span className="text-base text-slate-400 dark:text-slate-500">/10</span>
          </div>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {feedback.verdict}
        </p>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800/50">
        <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("whatYouSaid")}
        </div>
        <p className="mt-1 text-sm italic leading-relaxed text-slate-700 dark:text-slate-300">
          “{feedback.transcript}”
        </p>
      </div>

      {feedback.whatWorked?.length > 0 && (
        <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            {t("exerciseWhatWorkedLabel")}
          </div>
          <ul className="mt-2 space-y-1">
            {feedback.whatWorked.map((s, i) => (
              <li key={i} className="text-sm leading-relaxed text-emerald-900 dark:text-emerald-200">
                <span className="mr-1">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {feedback.whatToFix?.length > 0 && (
        <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            {t("exerciseWhatToFixLabel")}
          </div>
          <ul className="mt-2 space-y-1">
            {feedback.whatToFix.map((s, i) => (
              <li key={i} className="text-sm leading-relaxed text-amber-900 dark:text-amber-200">
                <span className="mr-1">·</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {feedback.betterExamples?.length > 0 && (
        <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            {t("exerciseBetterExamplesLabel")}
          </div>
          <ul className="mt-2 space-y-2">
            {feedback.betterExamples.map((ex, i) => (
              <li key={i} className="flex items-start gap-2">
                <p className="flex-1 text-sm italic leading-relaxed text-blue-900 dark:text-blue-200">
                  “{ex}”
                </p>
                <SpeakButton
                  text={ex}
                  labelPlay=""
                  labelStop=""
                  className="shrink-0 rounded-full border border-blue-200 bg-white p-1.5 text-xs text-blue-700 transition active:scale-95 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-200"
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          className="flex-1 rounded-full border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 active:scale-95 dark:border-slate-600 dark:text-slate-200"
        >
          {t("tryAgainShort")}
        </button>
        <button
          type="button"
          onClick={onNewVariation}
          className="flex-1 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white active:scale-95 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          {t("exerciseNewVariation")}
        </button>
      </div>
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
