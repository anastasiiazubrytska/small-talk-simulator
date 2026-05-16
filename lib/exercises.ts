import type { Locale } from "./i18n";

type LocalizedString = Record<Locale, string>;

export type Exercise = {
  id: string;
  emoji: string;
  /** Localized card title. */
  title: LocalizedString;
  /** Localized one-liner under the title. */
  shortDescription: LocalizedString;
  /** English description of the specific skill being tested — used in the feedback prompt. */
  skillFocus: string;
  /** English instruction telling the scenario generator what kind of mini-scene to invent. */
  scenePromptHint: string;
  /** True if the scenario should include an AI setup line that the learner must react to. */
  needsAiSetup: boolean;
};

export const EXERCISES: Exercise[] = [
  {
    id: "start-conversation",
    emoji: "🎬",
    title: {
      en: "Start a conversation",
      es: "Iniciar una conversación",
      fr: "Démarrer une conversation",
      de: "Ein Gespräch beginnen",
      it: "Iniziare una conversazione",
    },
    shortDescription: {
      en: "Cold open. No one's said anything yet. Your move.",
      es: "Arranque en frío. Nadie ha dicho nada. Tu turno.",
      fr: "Démarrage à froid. Personne n'a parlé. À toi de jouer.",
      de: "Kaltstart. Niemand hat gesprochen. Du bist dran.",
      it: "Inizio a freddo. Nessuno ha detto niente. Tocca a te.",
    },
    skillFocus:
      "Opening a cold conversation. Look for: a real hook (specific observation, light remark on something concrete in the scene), comfort breaking the silence, avoidance of dead clichés ('how are you', 'nice weather').",
    scenePromptHint:
      "Invent a realistic everyday situation where the learner is near a stranger they could plausibly start a conversation with (queue, elevator, gym, gallery, dog park, conference snack table, etc.). No one has spoken yet — set the scene visually so the learner has something concrete to grab onto.",
    needsAiSetup: false,
  },
  {
    id: "continue-topic",
    emoji: "🔗",
    title: {
      en: "Continue the topic",
      es: "Continuar el tema",
      fr: "Poursuivre le sujet",
      de: "Das Thema weiterführen",
      it: "Continuare l'argomento",
    },
    shortDescription: {
      en: "They said something. Keep it alive — don't let it flatline.",
      es: "Dijeron algo. Mantenlo vivo, no dejes que muera.",
      fr: "Ils ont dit quelque chose. Maintiens-le, ne le laisse pas mourir.",
      de: "Sie haben etwas gesagt. Halt es am Leben — lass es nicht versanden.",
      it: "Hanno detto qualcosa. Tienilo vivo, non lasciarlo morire.",
    },
    skillFocus:
      "Building on what the other person just said. Look for: explicit acknowledgement of their line, an added angle (an anecdote, a related curiosity, an observation), and an opening for them to keep going.",
    scenePromptHint:
      "Invent a brief scene with another person who just said something specific and concrete about their life (a recent activity, mild complaint, observation about today). The aiSetupLine must be a real, hookable utterance — not generic.",
    needsAiSetup: true,
  },
  {
    id: "interesting-question",
    emoji: "❓",
    title: {
      en: "Ask an interesting question",
      es: "Hacer una pregunta interesante",
      fr: "Poser une question intéressante",
      de: "Eine interessante Frage stellen",
      it: "Fare una domanda interessante",
    },
    shortDescription: {
      en: "Beyond 'what do you do'. Spark something real.",
      es: "Más allá de '¿a qué te dedicas?'. Despierta algo real.",
      fr: "Au-delà de « tu fais quoi dans la vie ? ». Provoque quelque chose de vrai.",
      de: "Mehr als 'Was machst du beruflich?'. Bring etwas Echtes ans Licht.",
      it: "Oltre il 'che lavoro fai?'. Tira fuori qualcosa di vero.",
    },
    skillFocus:
      "Asking a question that isn't a cliché and invites a real answer. Look for: specificity (anchored to the context, not generic), curiosity that feels genuine, and avoidance of yes/no traps and stock job/origin questions.",
    scenePromptHint:
      "Invent a scene where the learner has spoken briefly with another person about a low-stakes subject (weather, queue, weekend). Set up the moment for the learner to ask a question that takes the conversation somewhere more interesting. aiSetupLine should be a short utterance that just barely opens the door.",
    needsAiSetup: true,
  },
  {
    id: "awkward-pause",
    emoji: "😬",
    title: {
      en: "Get out of an awkward pause",
      es: "Salir de un silencio incómodo",
      fr: "Sortir d'un silence gênant",
      de: "Aus einer peinlichen Pause kommen",
      it: "Uscire da un silenzio imbarazzante",
    },
    shortDescription: {
      en: "Conversation died. 3 seconds in. Save it.",
      es: "La conversación murió. Llevas 3 segundos. Sálvala.",
      fr: "La conversation est morte. 3 secondes. Sauve-la.",
      de: "Das Gespräch ist gestorben. 3 Sekunden vergangen. Rette es.",
      it: "La conversazione è morta. Sono passati 3 secondi. Salvala.",
    },
    skillFocus:
      "Recovering from a dead pause without making it worse. Look for: lightness (acknowledging the pause with humor is OK, lamenting it is not), a fresh hook, and willingness to take a small social risk instead of overexplaining the silence.",
    scenePromptHint:
      "Invent a scene where the learner just finished a short, mediocre exchange with another person and the conversation has stalled. There's no aiSetupLine — describe the awkward silence in the scene. The learner's task is to break it.",
    needsAiSetup: false,
  },
  {
    id: "change-topic",
    emoji: "🔄",
    title: {
      en: "Switch topics smoothly",
      es: "Cambiar de tema con suavidad",
      fr: "Changer de sujet en douceur",
      de: "Das Thema sanft wechseln",
      it: "Cambiare argomento con naturalezza",
    },
    shortDescription: {
      en: "Current topic is a dead end. Pivot — gracefully.",
      es: "El tema actual no va a ningún lado. Pivota, con gracia.",
      fr: "Le sujet actuel est une impasse. Pivote, avec grâce.",
      de: "Das aktuelle Thema ist eine Sackgasse. Lenk um — galant.",
      it: "L'argomento attuale non porta da nessuna parte. Cambia direzione, con grazia.",
    },
    skillFocus:
      "Pivoting away from a topic without making it feel abrupt. Look for: a soft bridge (acknowledging where you've been before pivoting), a natural connection between old topic and new, and avoidance of jarring 'anyway, so...' transitions.",
    scenePromptHint:
      "Invent a scene where the conversation has gotten stuck on a flat or uncomfortable topic. aiSetupLine should be a line that signals the topic is going nowhere (or is mildly uncomfortable). The learner must pivot gracefully.",
    needsAiSetup: true,
  },
  {
    id: "make-joke",
    emoji: "😄",
    title: {
      en: "Land a joke",
      es: "Hacer un chiste",
      fr: "Placer une blague",
      de: "Einen Witz landen",
      it: "Fare una battuta",
    },
    shortDescription: {
      en: "Right moment, right read. Not cringe, not forced.",
      es: "Momento adecuado, lectura adecuada. Sin cringe, sin forzar.",
      fr: "Bon moment, bonne lecture. Ni gênant, ni forcé.",
      de: "Richtiger Moment, richtiges Gespür. Nicht cringe, nicht forciert.",
      it: "Momento giusto, lettura giusta. Senza cringe, senza forzature.",
    },
    skillFocus:
      "Making a light joke that fits the moment. Look for: the joke is calibrated to the setting (not edgy where it shouldn't be), it's specific to the moment rather than a canned line, and the delivery isn't forced or apologetic.",
    scenePromptHint:
      "Invent a low-stakes situation that has a natural opening for a small, situational joke (something mildly absurd or relatable just happened). aiSetupLine should casually reference the funny element. The learner's task is to land a tasteful joke that fits.",
    needsAiSetup: true,
  },
  {
    id: "give-compliment",
    emoji: "💐",
    title: {
      en: "Give a compliment without cringe",
      es: "Hacer un cumplido sin cringe",
      fr: "Faire un compliment sans gêne",
      de: "Ein Kompliment ohne Cringe machen",
      it: "Fare un complimento senza cringe",
    },
    shortDescription: {
      en: "Specific. Honest. Not performative. Land it.",
      es: "Específico. Honesto. Sin postureo. Aciértalo.",
      fr: "Spécifique. Sincère. Pas performatif. Réussis-le.",
      de: "Spezifisch. Ehrlich. Nicht aufgesetzt. Landen.",
      it: "Specifico. Sincero. Non recitato. Centra il bersaglio.",
    },
    skillFocus:
      "Complimenting in a way that feels genuine and grounded, not performative or creepy. Look for: specificity (about a choice they made, not their innate features), proportionality (light, not over-the-top), and natural flow within the conversation.",
    scenePromptHint:
      "Invent a scene where the learner has a natural reason to compliment another person on a deliberate choice they made (an unusual order at a coffee shop, a striking jacket, a thoughtful question in a meeting, a tasteful tattoo). aiSetupLine should be the person mentioning that thing offhand. The learner's task is to land a clean compliment.",
    needsAiSetup: true,
  },
];

export const getExercise = (id: string): Exercise | undefined =>
  EXERCISES.find((e) => e.id === id);
