import type { Locale } from "./i18n";

export type ActivityType = "session" | "exercise";

export type ActivityRecord = {
  id: string;
  timestamp: number;
  type: ActivityType;
  /** scenarioId for preset, "random" or "custom" otherwise; for exercise — exerciseId; for persona — personaId. */
  slug: string;
  /** Only meaningful for sessions. */
  variant?: "preset" | "random" | "custom" | "persona";
  locale: Locale;
  /** 0-10 score (final session score or single exercise score). */
  score: number;
  xpEarned: number;
};

export type Profile = {
  version: 1;
  records: ActivityRecord[];
};

export const STORAGE_KEY = "stss.profile.v1";

export function emptyProfile(): Profile {
  return { version: 1, records: [] };
}

export function loadProfile(): Profile {
  if (typeof window === "undefined") return emptyProfile();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.records)) {
      return { version: 1, records: parsed.records as ActivityRecord[] };
    }
  } catch {
    // ignore — fall through to empty
  }
  return emptyProfile();
}

export function saveProfile(p: Profile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore quota errors
  }
}

// XP formula:
//   session base = 15, exercise base = 8
//   score bonus = clamp(score, 0, 10)
//   first-time bonus on this specific slug = +10
export function computeXp(
  type: ActivityType,
  score: number,
  isFirstTime: boolean
): number {
  const base = type === "session" ? 15 : 8;
  const bonus = Math.max(0, Math.min(10, Math.round(score || 0)));
  const firstTime = isFirstTime ? 10 : 0;
  return base + bonus + firstTime;
}

export function totalXp(profile: Profile): number {
  return profile.records.reduce((sum, r) => sum + r.xpEarned, 0);
}

/** Linear levelling: every level costs 100 XP. Level 1 starts at 0 XP. */
export function levelInfo(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const currentLevelXp = (level - 1) * 100;
  const nextLevelXp = level * 100;
  const intoLevel = xp - currentLevelXp;
  const toNextLevel = nextLevelXp - xp;
  return { level, currentLevelXp, nextLevelXp, intoLevel, toNextLevel };
}

export function isFirstTimeOf(
  profile: Profile,
  type: ActivityType,
  slug: string
): boolean {
  return !profile.records.some((r) => r.type === type && r.slug === slug);
}

// --- Achievements ---

export type Achievement = {
  id: string;
  emoji: string;
  check: (profile: Profile) => boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-steps",
    emoji: "🎬",
    check: (p) => p.records.length >= 1,
  },
  {
    id: "conversationalist",
    emoji: "💬",
    check: (p) => p.records.filter((r) => r.type === "session").length >= 5,
  },
  {
    id: "drill-sergeant",
    emoji: "💪",
    check: (p) => p.records.filter((r) => r.type === "exercise").length >= 10,
  },
  {
    id: "skill-spike",
    emoji: "⚡",
    check: (p) => p.records.some((r) => r.type === "exercise" && r.score >= 9),
  },
  {
    id: "smooth-talker",
    emoji: "🗣",
    check: (p) => p.records.some((r) => r.type === "session" && r.score >= 9),
  },
  {
    id: "linguist",
    emoji: "🌐",
    check: (p) => new Set(p.records.map((r) => r.locale)).size >= 3,
  },
  {
    id: "persona-explorer",
    emoji: "🎭",
    check: (p) =>
      new Set(
        p.records
          .filter((r) => r.type === "session" && r.variant === "persona")
          .map((r) => r.slug)
      ).size >= 5,
  },
  {
    id: "centurion",
    emoji: "💯",
    check: (p) => totalXp(p) >= 100,
  },
  {
    id: "veteran",
    emoji: "🎯",
    check: (p) => p.records.length >= 25,
  },
  {
    id: "marathoner",
    emoji: "🏅",
    check: (p) => uniqueDays(p) >= 7,
  },
];

function uniqueDays(profile: Profile): number {
  return new Set(profile.records.map((r) => dayKey(r.timestamp))).size;
}

export function unlockedAchievementIds(profile: Profile): string[] {
  return ACHIEVEMENTS.filter((a) => a.check(profile)).map((a) => a.id);
}

// --- Streak ---

function dayKey(ts: number): string {
  // Use local date to define a "day" — matches what the user experiences.
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function currentStreak(profile: Profile): number {
  if (profile.records.length === 0) return 0;
  const days = new Set(profile.records.map((r) => dayKey(r.timestamp)));
  const today = new Date();
  let streak = 0;
  let allowMissingToday = true;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(dayKey(d.getTime()))) {
      streak += 1;
      allowMissingToday = false;
    } else if (allowMissingToday) {
      // Today isn't counted yet — keep looking backwards for the streak.
      continue;
    } else {
      break;
    }
  }
  return streak;
}

// --- Aggregates for analytics ---

export function activityByDay(
  profile: Profile,
  days = 30
): { date: string; xp: number; count: number }[] {
  const buckets: Record<string, { xp: number; count: number }> = {};
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    buckets[dayKey(d.getTime())] = { xp: 0, count: 0 };
  }
  for (const r of profile.records) {
    const key = dayKey(r.timestamp);
    if (buckets[key]) {
      buckets[key].xp += r.xpEarned;
      buckets[key].count += 1;
    }
  }
  return Object.entries(buckets).map(([date, v]) => ({ date, ...v }));
}

export function exerciseScoresByExercise(
  profile: Profile
): { exerciseId: string; avg: number; count: number }[] {
  const buckets: Record<string, { sum: number; count: number }> = {};
  for (const r of profile.records) {
    if (r.type !== "exercise") continue;
    if (!buckets[r.slug]) buckets[r.slug] = { sum: 0, count: 0 };
    buckets[r.slug].sum += r.score;
    buckets[r.slug].count += 1;
  }
  return Object.entries(buckets).map(([exerciseId, v]) => ({
    exerciseId,
    avg: v.count === 0 ? 0 : v.sum / v.count,
    count: v.count,
  }));
}

export function uniqueLocalesUsed(profile: Profile): Locale[] {
  return Array.from(new Set(profile.records.map((r) => r.locale))) as Locale[];
}

export function uniquePersonasMet(profile: Profile): string[] {
  return Array.from(
    new Set(
      profile.records
        .filter((r) => r.type === "session" && r.variant === "persona")
        .map((r) => r.slug)
    )
  );
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
