"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ACHIEVEMENTS,
  computeXp,
  currentStreak,
  emptyProfile,
  generateId,
  isFirstTimeOf,
  levelInfo,
  loadProfile,
  saveProfile,
  totalXp,
  unlockedAchievementIds,
  type ActivityRecord,
  type ActivityType,
  type Profile,
} from "@/lib/profile";
import type { Locale } from "@/lib/i18n";

export type AddRecordInput = {
  type: ActivityType;
  slug: string;
  variant?: "preset" | "random" | "custom" | "persona";
  locale: Locale;
  score: number;
};

export type AddRecordResult = {
  xpEarned: number;
  isFirstTime: boolean;
  newAchievementIds: string[];
  leveledUp: boolean;
  newLevel: number;
};

type ProfileContextValue = {
  profile: Profile;
  totalXp: number;
  level: number;
  intoLevel: number;
  nextLevelXp: number;
  toNextLevel: number;
  streak: number;
  unlockedIds: string[];
  /** True after the localStorage profile has been read on the client. Use to avoid SSR/CSR mismatches. */
  ready: boolean;
  /** Returns the XP earned + which achievements unlocked from this record. */
  addRecord: (input: AddRecordInput) => AddRecordResult;
  reset: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  // SSR-safe: start with empty profile; client effect loads from localStorage.
  const [profile, setProfile] = useState<Profile>(() => emptyProfile());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  const addRecord = useCallback(
    (input: AddRecordInput): AddRecordResult => {
      const prevXp = totalXp(profile);
      const prevLevel = levelInfo(prevXp).level;
      const prevUnlocked = new Set(unlockedAchievementIds(profile));

      const firstTime = isFirstTimeOf(profile, input.type, input.slug);
      const xpEarned = computeXp(input.type, input.score, firstTime);
      const record: ActivityRecord = {
        id: generateId(),
        timestamp: Date.now(),
        type: input.type,
        slug: input.slug,
        variant: input.variant,
        locale: input.locale,
        score: input.score,
        xpEarned,
      };
      const next: Profile = { version: 1, records: [...profile.records, record] };
      setProfile(next);
      saveProfile(next);

      const newXp = totalXp(next);
      const newLevel = levelInfo(newXp).level;
      const newUnlocked = unlockedAchievementIds(next);
      const newAchievementIds = newUnlocked.filter((id) => !prevUnlocked.has(id));

      return {
        xpEarned,
        isFirstTime: firstTime,
        newAchievementIds,
        leveledUp: newLevel > prevLevel,
        newLevel,
      };
    },
    [profile]
  );

  const reset = useCallback(() => {
    const fresh = emptyProfile();
    setProfile(fresh);
    saveProfile(fresh);
  }, []);

  const value = useMemo<ProfileContextValue>(() => {
    const xp = totalXp(profile);
    const li = levelInfo(xp);
    return {
      profile,
      totalXp: xp,
      level: li.level,
      intoLevel: li.intoLevel,
      nextLevelXp: li.nextLevelXp,
      toNextLevel: li.toNextLevel,
      streak: currentStreak(profile),
      unlockedIds: unlockedAchievementIds(profile),
      ready,
      addRecord,
      reset,
    };
  }, [profile, addRecord, reset, ready]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside <ProfileProvider>.");
  return ctx;
}

export { ACHIEVEMENTS };
