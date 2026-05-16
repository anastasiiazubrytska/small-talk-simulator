"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

export default function CustomPage() {
  const router = useRouter();
  const { t } = useLocale();
  const [desc, setDesc] = useState("");
  const trimmed = desc.trim();
  const canStart = trimmed.length >= 10;

  function start() {
    if (!canStart) return;
    router.push(`/session/custom?desc=${encodeURIComponent(trimmed)}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 transition-colors sm:px-6 sm:py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-md sm:max-w-2xl">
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

        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-50">
            {t("customPageTitle")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            {t("customPageHint")}
          </p>
        </header>

        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value.slice(0, 1000))}
          placeholder={t("customPagePlaceholder")}
          rows={6}
          autoFocus
          className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-base text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900/40"
        />
        <div className="mt-1 text-right text-xs text-slate-400 dark:text-slate-500">
          {desc.length}/1000
        </div>

        <button
          type="button"
          onClick={start}
          disabled={!canStart}
          className="mt-4 w-full rounded-full bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition active:scale-95 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
        >
          {t("customPageStart")}
        </button>
      </div>
    </main>
  );
}
