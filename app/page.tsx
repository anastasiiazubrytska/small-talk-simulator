"use client";

import Link from "next/link";
import { CONTEXTS } from "@/lib/contexts";
import { EXERCISES } from "@/lib/exercises";
import { PERSONAS } from "@/lib/personas";
import { useLocale } from "@/components/LocaleProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useProfile } from "@/components/ProfileProvider";

export default function Home() {
  const { locale, t } = useLocale();
  const { level, totalXp, ready } = useProfile();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-6 transition-colors sm:px-6 sm:py-10 dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-md sm:max-w-3xl lg:max-w-5xl">
        {/* Toolbar */}
        <div className="mb-6 flex items-center justify-end gap-2 sm:mb-8">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition active:scale-95 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600"
            aria-label={t("profileLink")}
          >
            <span aria-hidden>👤</span>
            <span className="hidden sm:inline">{t("profileLink")}</span>
            {ready && (
              <span className="rounded-full bg-emerald-100 px-1.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                L{level} · {totalXp}
              </span>
            )}
          </Link>
          <ThemeSwitcher />
          <LocaleSwitcher />
        </div>

        {/* Hero */}
        <header className="mb-8 text-center sm:mb-12">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-slate-50">
            Small Talk Simulator{" "}
            <span className="bg-gradient-to-r from-emerald-500 to-blue-500 bg-clip-text text-transparent">
              2.0
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg dark:text-slate-400">
            {t("appSubtitle")}
          </p>
        </header>

        {/* Hero cards: Random + Custom */}
        <section className="mb-6">
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <Link
              href="/session/random"
              className="group relative overflow-hidden rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white p-5 shadow-sm transition active:scale-[0.99] hover:border-emerald-300 hover:shadow-md sm:p-6 dark:border-emerald-800/50 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 dark:hover:border-emerald-700"
            >
              <div className="flex items-start gap-4">
                <span className="text-4xl sm:text-5xl" aria-hidden>🎲</span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-lg font-semibold text-slate-900 sm:text-xl dark:text-slate-50">
                      {t("surpriseMeTitle")}
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                      {t("randomBadge")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {t("surpriseMeDesc")}
                  </p>
                </div>
                <span
                  className="text-2xl leading-none text-emerald-400 transition group-hover:translate-x-1 dark:text-emerald-500"
                  aria-hidden
                >
                  ›
                </span>
              </div>
            </Link>

            <Link
              href="/custom"
              className="group relative overflow-hidden rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 via-white to-white p-5 shadow-sm transition active:scale-[0.99] hover:border-blue-300 hover:shadow-md sm:p-6 dark:border-blue-800/50 dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900 dark:hover:border-blue-700"
            >
              <div className="flex items-start gap-4">
                <span className="text-4xl sm:text-5xl" aria-hidden>✍️</span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-lg font-semibold text-slate-900 sm:text-xl dark:text-slate-50">
                      {t("customTitle")}
                    </div>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                      {t("customBadge")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {t("customDesc")}
                  </p>
                </div>
                <span
                  className="text-2xl leading-none text-blue-400 transition group-hover:translate-x-1 dark:text-blue-500"
                  aria-hidden
                >
                  ›
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Preset scenarios grid */}
        <section>
          <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("chooseScenario")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONTEXTS.map((ctx) => (
              <Link
                key={ctx.id}
                href={`/session/${ctx.id}`}
                className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition active:scale-[0.99] hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600"
              >
                <span className="text-3xl sm:text-4xl" aria-hidden>
                  {ctx.emoji}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {ctx.title[locale]}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                    {ctx.shortDescription[locale]}
                  </p>
                </div>
                <span
                  className="text-xl leading-none text-slate-400 transition group-hover:translate-x-0.5 dark:text-slate-500"
                  aria-hidden
                >
                  ›
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Personas */}
        <section className="mt-10">
          <div className="mb-3 flex items-baseline justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t("personasTitle")}
            </h2>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {t("personasSubtitle")}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PERSONAS.map((p) => (
              <Link
                key={p.id}
                href={`/persona/${p.id}`}
                className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition active:scale-[0.99] hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600"
              >
                <span className="text-3xl" aria-hidden>
                  {p.emoji}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {p.title[locale]}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                    {p.shortDescription[locale]}
                  </p>
                </div>
                <span
                  className="text-lg leading-none text-slate-400 transition group-hover:translate-x-0.5 dark:text-slate-500"
                  aria-hidden
                >
                  ›
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Quick exercises */}
        <section className="mt-10">
          <div className="mb-3 flex items-baseline justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t("exercisesTitle")}
            </h2>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {t("exercisesSubtitle")}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXERCISES.map((ex) => (
              <Link
                key={ex.id}
                href={`/exercise/${ex.id}`}
                className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition active:scale-[0.99] hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600"
              >
                <span className="text-3xl" aria-hidden>{ex.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {ex.title[locale]}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                    {ex.shortDescription[locale]}
                  </p>
                </div>
                <span
                  className="text-lg leading-none text-slate-400 transition group-hover:translate-x-0.5 dark:text-slate-500"
                  aria-hidden
                >
                  ›
                </span>
              </Link>
            ))}
          </div>
        </section>

        <p className="mt-10 text-center text-xs text-slate-400 dark:text-slate-500">
          {t("footerNote")}
        </p>
      </div>
    </main>
  );
}
