"use client";

import { useEffect, useState } from "react";
import { LOCALE_BCP47, type Locale } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

type Props = {
  /** Concatenated text the browser TTS will speak. */
  text: string;
  /** Optional override (defaults to current UI locale). */
  forceLocale?: Locale;
  labelPlay: string;
  labelStop: string;
  className?: string;
};

/**
 * Web Speech API wrapper. Browser-native TTS:
 * - free, no extra API call
 * - works offline once the voices are installed
 * - quality varies by OS but all 5 supported languages are widely available
 */
export function SpeakButton({ text, forceLocale, labelPlay, labelStop, className }: Props) {
  const { locale: contextLocale } = useLocale();
  const locale = forceLocale ?? contextLocale;
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window
    );
  }, []);

  // Clean up if the component unmounts mid-utterance.
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = () => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    synth.cancel(); // never queue
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LOCALE_BCP47[locale];
    utter.rate = 0.95;
    utter.pitch = 1;
    // Try to pick a voice that matches the BCP-47 tag exactly, then prefix.
    const voices = synth.getVoices();
    const exact = voices.find((v) => v.lang === LOCALE_BCP47[locale]);
    const prefix = voices.find((v) => v.lang.startsWith(`${locale}-`) || v.lang === locale);
    if (exact || prefix) utter.voice = exact ?? prefix!;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utter);
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={speaking ? stop : speak}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition active:scale-95 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500"
      }
    >
      <span aria-hidden>{speaking ? "⏹" : "🔊"}</span>
      <span>{speaking ? labelStop : labelPlay}</span>
    </button>
  );
}
