import type { Locale } from "./i18n";

type LocalizedString = Record<Locale, string>;

type AchievementLabel = {
  title: LocalizedString;
  description: LocalizedString;
};

export const ACHIEVEMENT_LABELS: Record<string, AchievementLabel> = {
  "first-steps": {
    title: {
      en: "First steps",
      es: "Primeros pasos",
      fr: "Premiers pas",
      de: "Erste Schritte",
      it: "Primi passi",
    },
    description: {
      en: "Complete your first activity.",
      es: "Completa tu primera actividad.",
      fr: "Termine ta première activité.",
      de: "Schließe deine erste Aktivität ab.",
      it: "Completa la tua prima attività.",
    },
  },
  conversationalist: {
    title: {
      en: "Conversationalist",
      es: "Conversador",
      fr: "Bavard·e",
      de: "Gesprächskünstler:in",
      it: "Chiacchierone",
    },
    description: {
      en: "Finish 5 multi-turn sessions.",
      es: "Completa 5 sesiones completas.",
      fr: "Termine 5 sessions complètes.",
      de: "Schließe 5 vollständige Gespräche ab.",
      it: "Completa 5 sessioni complete.",
    },
  },
  "drill-sergeant": {
    title: {
      en: "Drill sergeant",
      es: "Sargento de instrucción",
      fr: "Instructeur",
      de: "Drill-Sergeant",
      it: "Istruttore",
    },
    description: {
      en: "Complete 10 quick exercises.",
      es: "Completa 10 ejercicios rápidos.",
      fr: "Termine 10 exercices rapides.",
      de: "Mache 10 schnelle Übungen.",
      it: "Completa 10 esercizi rapidi.",
    },
  },
  "skill-spike": {
    title: {
      en: "Skill spike",
      es: "Pico de habilidad",
      fr: "Pic de compétence",
      de: "Skill-Spitze",
      it: "Picco di abilità",
    },
    description: {
      en: "Score 9+ on any exercise.",
      es: "Saca 9+ en cualquier ejercicio.",
      fr: "Obtiens 9+ à un exercice.",
      de: "Erreiche 9+ in einer Übung.",
      it: "Ottieni 9+ in un esercizio.",
    },
  },
  "smooth-talker": {
    title: {
      en: "Smooth talker",
      es: "Hablador fluido",
      fr: "Beau parleur",
      de: "Wortgewandt",
      it: "Affabulatore",
    },
    description: {
      en: "Score 9+ on a session summary.",
      es: "Saca 9+ en un resumen de sesión.",
      fr: "Obtiens 9+ au bilan d'une session.",
      de: "Erreiche 9+ in einer Gesprächs-Zusammenfassung.",
      it: "Ottieni 9+ in un riepilogo di sessione.",
    },
  },
  linguist: {
    title: {
      en: "Linguist",
      es: "Lingüista",
      fr: "Linguiste",
      de: "Sprachenfreund:in",
      it: "Linguista",
    },
    description: {
      en: "Practice in 3 different languages.",
      es: "Practica en 3 idiomas distintos.",
      fr: "Pratique dans 3 langues différentes.",
      de: "Übe in 3 verschiedenen Sprachen.",
      it: "Pratica in 3 lingue diverse.",
    },
  },
  "persona-explorer": {
    title: {
      en: "Persona explorer",
      es: "Explorador de personajes",
      fr: "Explorateur de personnages",
      de: "Charakter-Entdecker",
      it: "Esploratore di personaggi",
    },
    description: {
      en: "Talk to 5 different personas.",
      es: "Habla con 5 personajes distintos.",
      fr: "Parle à 5 personnages différents.",
      de: "Sprich mit 5 verschiedenen Charakteren.",
      it: "Parla con 5 personaggi diversi.",
    },
  },
  centurion: {
    title: {
      en: "Centurion",
      es: "Centurión",
      fr: "Centurion",
      de: "Centurio",
      it: "Centurione",
    },
    description: {
      en: "Reach 100 total XP.",
      es: "Alcanza 100 XP totales.",
      fr: "Atteins 100 XP au total.",
      de: "Erreiche 100 XP insgesamt.",
      it: "Raggiungi 100 XP totali.",
    },
  },
  veteran: {
    title: {
      en: "Veteran",
      es: "Veterano",
      fr: "Vétéran",
      de: "Veteran",
      it: "Veterano",
    },
    description: {
      en: "Complete 25 activities total.",
      es: "Completa 25 actividades en total.",
      fr: "Termine 25 activités au total.",
      de: "Schließe 25 Aktivitäten insgesamt ab.",
      it: "Completa 25 attività in totale.",
    },
  },
  marathoner: {
    title: {
      en: "Marathoner",
      es: "Maratoniano",
      fr: "Marathonien",
      de: "Marathonläufer:in",
      it: "Maratoneta",
    },
    description: {
      en: "Practice on 7 different days.",
      es: "Practica en 7 días distintos.",
      fr: "Pratique sur 7 jours différents.",
      de: "Übe an 7 verschiedenen Tagen.",
      it: "Pratica in 7 giorni diversi.",
    },
  },
};

export function achievementTitle(id: string, locale: Locale): string {
  return ACHIEVEMENT_LABELS[id]?.title[locale] ?? id;
}

export function achievementDescription(id: string, locale: Locale): string {
  return ACHIEVEMENT_LABELS[id]?.description[locale] ?? "";
}
