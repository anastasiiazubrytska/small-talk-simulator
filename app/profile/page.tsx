"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useProfile, ACHIEVEMENTS } from "@/components/ProfileProvider";
import { achievementTitle, achievementDescription } from "@/lib/achievements-i18n";
import {
  activityByDay,
  exerciseScoresByExercise,
  uniqueLocalesUsed,
  uniquePersonasMet,
  type ActivityRecord,
} from "@/lib/profile";
import { EXERCISES } from "@/lib/exercises";
import { PERSONAS } from "@/lib/personas";
import { CONTEXTS } from "@/lib/contexts";

export default function ProfilePage() {
  const { locale, t } = useLocale();
  const {
    profile,
    totalXp,
    level,
    intoLevel,
    toNextLevel,
    streak,
    unlockedIds,
    reset,
  } = useProfile();

  const sessions = profile.records.filter((r) => r.type === "session").length;
  const exercises = profile.records.filter((r) => r.type === "exercise").length;
  const personas = uniquePersonasMet(profile).length;
  const languagesCount = uniqueLocalesUsed(profile).length;

  const days = useMemo(() => activityByDay(profile, 30), [profile]);
  const dayMax = Math.max(1, ...days.map((d) => d.xp));

  const skills = useMemo(() => exerciseScoresByExercise(profile), [profile]);

  const recent = useMemo(
    () =>
      [...profile.records]
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 10),
    [profile]
  );

  const onReset = () => {
    if (typeof window === "undefined") return;
    if (window.confirm(t("resetProfileConfirm"))) reset();
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-6 transition-colors sm:px-6 sm:py-10 dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-md sm:max-w-3xl lg:max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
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

        <header className="mb-8 text-center sm:mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {t("profileTitle")}
          </h1>
        </header>

        {/* Level + XP */}
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t("levelLabel")}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-5xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  {level}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  · {totalXp} {t("xpLabel")}
                </span>
              </div>
            </div>
            <div className="text-right text-xs text-slate-500 dark:text-slate-400">
              {t("toNextLevel").replace("{n}", String(toNextLevel))}
            </div>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all"
              style={{ width: `${(intoLevel / 100) * 100}%` }}
            />
          </div>
        </section>

        {/* Stats */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatCard label={t("statSessions")} value={sessions} emoji="💬" />
          <StatCard label={t("statExercises")} value={exercises} emoji="💪" />
          <StatCard label={t("statPersonas")} value={personas} emoji="🎭" />
          <StatCard label={t("statLanguages")} value={languagesCount} emoji="🌐" />
          <StatCard label={t("statStreak")} value={streak} emoji="🔥" />
        </section>

        {/* Activity chart */}
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("activityChartLabel")}
          </div>
          <div className="flex items-end gap-[2px] h-28">
            {days.map((d) => {
              const h = (d.xp / dayMax) * 100;
              return (
                <div
                  key={d.date}
                  title={`${d.date} · ${d.xp} XP · ${d.count}×`}
                  className="flex-1 rounded-t bg-slate-100 dark:bg-slate-700"
                >
                  {d.xp > 0 && (
                    <div
                      className="h-full rounded-t bg-gradient-to-t from-emerald-500 to-emerald-300 dark:from-emerald-600 dark:to-emerald-400"
                      style={{
                        height: `${Math.max(6, h)}%`,
                        marginTop: `${100 - Math.max(6, h)}%`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
            <span>{days[0]?.date.slice(5)}</span>
            <span>{days[days.length - 1]?.date.slice(5)}</span>
          </div>
        </section>

        {/* Skills heatmap */}
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("skillsChartLabel")}
          </div>
          {skills.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("noSkillsYet")}
            </p>
          ) : (
            <ul className="space-y-3">
              {skills.map((s) => {
                const ex = EXERCISES.find((e) => e.id === s.exerciseId);
                const pct = (s.avg / 10) * 100;
                const barColor =
                  s.avg >= 7
                    ? "from-emerald-500 to-emerald-300 dark:from-emerald-600 dark:to-emerald-400"
                    : s.avg >= 4
                    ? "from-amber-500 to-amber-300 dark:from-amber-600 dark:to-amber-400"
                    : "from-red-500 to-red-300 dark:from-red-600 dark:to-red-400";
                return (
                  <li key={s.exerciseId}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {ex?.emoji} {ex ? ex.title[locale] : s.exerciseId}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {s.avg.toFixed(1)}/10 · {s.count}×
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Achievements */}
        <section className="mb-6">
          <div className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("achievementsLabel")}
            <span className="ml-2 text-slate-400 dark:text-slate-500">
              {unlockedIds.length}/{ACHIEVEMENTS.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {ACHIEVEMENTS.map((a) => {
              const unlocked = unlockedIds.includes(a.id);
              return (
                <div
                  key={a.id}
                  className={`rounded-2xl border p-3 text-center transition ${
                    unlocked
                      ? "border-amber-300 bg-amber-50 dark:border-amber-700/60 dark:bg-amber-950/30"
                      : "border-slate-200 bg-slate-50 opacity-50 dark:border-slate-700 dark:bg-slate-800/30"
                  }`}
                  title={achievementDescription(a.id, locale)}
                >
                  <div className="text-2xl">{a.emoji}</div>
                  <div
                    className={`mt-1 text-[11px] font-semibold leading-tight ${
                      unlocked
                        ? "text-amber-900 dark:text-amber-200"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {achievementTitle(a.id, locale)}
                  </div>
                  {!unlocked && (
                    <div className="mt-1 text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {t("achievementLocked")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent activity */}
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("recentActivityLabel")}
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("noActivityYet")}
            </p>
          ) : (
            <ul className="space-y-2">
              {recent.map((r) => (
                <RecentRow key={r.id} record={r} />
              ))}
            </ul>
          )}
        </section>

        {profile.records.length > 0 && (
          <div className="mb-6 text-center">
            <button
              type="button"
              onClick={onReset}
              className="text-xs text-slate-400 underline-offset-2 hover:underline dark:text-slate-500"
            >
              {t("resetProfileLabel")}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  emoji,
}: {
  label: string;
  value: number;
  emoji: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
      <div className="text-2xl" aria-hidden>
        {emoji}
      </div>
      <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
        {value}
      </div>
      <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </div>
    </div>
  );
}

function RecentRow({ record }: { record: ActivityRecord }) {
  const { locale, t } = useLocale();
  const dt = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(record.timestamp);

  const { label, emoji } = describe(record, locale);
  const typeLabel =
    record.type === "session" ? t("activityTypeSession") : t("activityTypeExercise");

  const scoreColor =
    record.score >= 7
      ? "text-emerald-600 dark:text-emerald-400"
      : record.score >= 4
      ? "text-amber-600 dark:text-amber-400"
      : "text-red-600 dark:text-red-400";

  return (
    <li className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900/50">
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
          {label}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          {typeLabel} · {dt}
        </div>
      </div>
      <div className="text-right">
        <div className={`text-sm font-bold ${scoreColor}`}>
          {record.score}/10
        </div>
        <div className="text-[10px] text-amber-600 dark:text-amber-400">
          +{record.xpEarned} XP
        </div>
      </div>
    </li>
  );
}

function describe(
  record: ActivityRecord,
  locale: ReturnType<typeof useLocale>["locale"]
): { label: string; emoji: string } {
  if (record.type === "exercise") {
    const ex = EXERCISES.find((e) => e.id === record.slug);
    return ex
      ? { label: ex.title[locale], emoji: ex.emoji }
      : { label: record.slug, emoji: "💪" };
  }
  if (record.variant === "persona") {
    const p = PERSONAS.find((x) => x.id === record.slug);
    return p
      ? { label: p.title[locale], emoji: p.emoji }
      : { label: record.slug, emoji: "🎭" };
  }
  if (record.variant === "preset") {
    const c = CONTEXTS.find((x) => x.id === record.slug);
    return c
      ? { label: c.title[locale], emoji: c.emoji }
      : { label: record.slug, emoji: "💬" };
  }
  if (record.variant === "random") return { label: "Random", emoji: "🎲" };
  if (record.variant === "custom") return { label: "Custom", emoji: "✍️" };
  return { label: record.slug, emoji: "💬" };
}
