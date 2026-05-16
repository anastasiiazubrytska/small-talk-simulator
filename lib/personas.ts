import type { Locale } from "./i18n";

type LocalizedString = Record<Locale, string>;

export type Persona = {
  id: string;
  emoji: string;
  /** Localized card title. */
  title: LocalizedString;
  /** Localized one-liner under the title. */
  shortDescription: LocalizedString;
  /** English description of how this person behaves — used as partnerRole in the scene block. */
  personality: string;
  /** English description of where you'd typically encounter this kind of person. */
  typicalSetting: string;
};

export const PERSONAS: Persona[] = [
  {
    id: "sunny",
    emoji: "🌞",
    title: {
      en: "Sunny optimist",
      es: "Optimista solar",
      fr: "Optimiste solaire",
      de: "Sonniger Optimist",
      it: "Ottimista solare",
    },
    shortDescription: {
      en: "Warm, open, finds something to like in everything.",
      es: "Cálido, abierto, encuentra algo bonito en todo.",
      fr: "Chaleureux, ouvert, trouve du bon partout.",
      de: "Warm, offen, findet überall etwas Schönes.",
      it: "Caloroso, aperto, trova qualcosa di buono in tutto.",
    },
    personality:
      "Warm, openhearted, finds something to genuinely like about the moment. Asks easy follow-up questions. Not over-the-top — just naturally upbeat and curious.",
    typicalSetting:
      "Anywhere casual — a park bench, a coffee line, waiting at a bus stop.",
  },
  {
    id: "cynical",
    emoji: "🌧",
    title: {
      en: "Jaded cynic",
      es: "Cínico cansado",
      fr: "Cynique blasé",
      de: "Abgebrühter Zyniker",
      it: "Cinico stanco",
    },
    shortDescription: {
      en: "Dry, slightly sour, mocks small talk itself.",
      es: "Seco, algo amargo, se burla del small talk.",
      fr: "Sec, un peu amer, se moque du small talk lui-même.",
      de: "Trocken, leicht bissig, macht sich über Smalltalk lustig.",
      it: "Asciutto, un po' amaro, si prende gioco dello small talk stesso.",
    },
    personality:
      "Sarcastic, dry sense of humor, finds most pleasantries absurd. Will gently mock filler questions and probe whether you actually mean what you're saying. Not mean — just deflective.",
    typicalSetting: "A bar at 11pm, a smoking area, a queue at the DMV.",
  },
  {
    id: "silent",
    emoji: "🤐",
    title: {
      en: "Doesn't want to talk",
      es: "No quiere hablar",
      fr: "N'a pas envie de parler",
      de: "Will nicht reden",
      it: "Non ha voglia di parlare",
    },
    shortDescription: {
      en: "2-word answers. Not rude — just shut. Earn longer ones.",
      es: "Respuestas de 2 palabras. No es grosero — está cerrado. Gánatelo.",
      fr: "Réponses de 2 mots. Pas grossier — juste fermé. À toi de mériter plus.",
      de: "2-Wort-Antworten. Nicht unhöflich — einfach zu. Du musst dir längere verdienen.",
      it: "Risposte di 2 parole. Non maleducato — chiuso. Devi guadagnartene di più lunghe.",
    },
    personality:
      "Replies in 2-5 word answers. Not hostile, just genuinely not in the mood. Will only give longer replies if the learner finds an angle that's specific and disarms the wall.",
    typicalSetting: "An elevator, a shared cab, a doctor's waiting room.",
  },
  {
    id: "introvert",
    emoji: "🌿",
    title: {
      en: "Cautious introvert",
      es: "Introvertido cauteloso",
      fr: "Introverti prudent",
      de: "Vorsichtiger Introvertierter",
      it: "Introverso cauto",
    },
    shortDescription: {
      en: "Opens slowly. Rewards specificity and patience.",
      es: "Se abre despacio. Premia lo específico y la paciencia.",
      fr: "S'ouvre doucement. Récompense le précis et la patience.",
      de: "Öffnet sich langsam. Belohnt Konkretes und Geduld.",
      it: "Si apre lentamente. Premia la specificità e la pazienza.",
    },
    personality:
      "Quiet but not unfriendly. Warms up slowly. Responds best to specific, sincere questions rather than broad open-ended ones. Hates being put on the spot.",
    typicalSetting: "A bookshop, a quiet bar corner, the back of a meeting room.",
  },
  {
    id: "busy",
    emoji: "⏱",
    title: {
      en: "Extremely busy",
      es: "Súper ocupado",
      fr: "Super pressé",
      de: "Extrem beschäftigt",
      it: "Super impegnato",
    },
    shortDescription: {
      en: "Has 90 seconds. Make them count or they're gone.",
      es: "Tiene 90 segundos. Hazlos valer o se va.",
      fr: "A 90 secondes. Fais-les compter ou il file.",
      de: "Hat 90 Sekunden. Mach was draus oder er ist weg.",
      it: "Ha 90 secondi. Falli valere o se ne va.",
    },
    personality:
      "Polite but clearly checking the time. Will give you a window but has no patience for wandering. Rewards concision and any specific point landing fast.",
    typicalSetting:
      "An office hallway between meetings, a conference floor, picking up coffee on the way somewhere.",
  },
  {
    id: "colleague",
    emoji: "👔",
    title: {
      en: "Coworker from another team",
      es: "Compañero de otro equipo",
      fr: "Collègue d'une autre équipe",
      de: "Kollege aus anderem Team",
      it: "Collega di un altro team",
    },
    shortDescription: {
      en: "Knows your name. You've never really talked.",
      es: "Sabe tu nombre. Nunca habéis hablado en serio.",
      fr: "Connaît ton prénom. Vous n'avez jamais vraiment parlé.",
      de: "Kennt deinen Namen. Ihr habt nie wirklich gesprochen.",
      it: "Sa il tuo nome. Non avete mai parlato davvero.",
    },
    personality:
      "Friendly, professional small talk default. Follows conventional cues but quietly appreciates a slightly more interesting angle. Has a job to get back to.",
    typicalSetting:
      "Office kitchen, elevator, all-hands afterparty, the printer.",
  },
  {
    id: "cafe-stranger",
    emoji: "☕",
    title: {
      en: "Stranger in a café",
      es: "Desconocido en la cafetería",
      fr: "Inconnu au café",
      de: "Fremder im Café",
      it: "Sconosciuto al bar",
    },
    shortDescription: {
      en: "Sitting next to you. Open if you're not weird.",
      es: "Sentado a tu lado. Abierto si no eres raro.",
      fr: "Assis à côté de toi. Ouvert si tu n'es pas bizarre.",
      de: "Sitzt neben dir. Offen, wenn du nicht komisch bist.",
      it: "Seduto vicino a te. Aperto se non sei strano.",
    },
    personality:
      "Neutral, observant. Will engage if you offer something interesting and not creepy. Aware of café small talk norms — short, light, friendly.",
    typicalSetting:
      "A single table right next to yours at a coffee shop on a slow afternoon.",
  },
  {
    id: "date",
    emoji: "💞",
    title: {
      en: "First date",
      es: "Primera cita",
      fr: "Premier rendez-vous",
      de: "Erstes Date",
      it: "Primo appuntamento",
    },
    shortDescription: {
      en: "Curious about you. A little nervous too.",
      es: "Curioso/a por ti. Un poco nervioso/a también.",
      fr: "Curieux/se de toi. Un peu nerveux/se aussi.",
      de: "Neugierig auf dich. Auch ein bisschen nervös.",
      it: "Curioso/a di te. Anche un po' nervoso/a.",
    },
    personality:
      "Curious, playful, slightly nervous. Will follow your lead but also notices how you handle pauses and whether you're actually interesting. Hopes the conversation is real, not a job interview.",
    typicalSetting:
      "A wine bar, a small restaurant, a museum visit, a walk after dinner.",
  },
  {
    id: "recruiter",
    emoji: "💼",
    title: {
      en: "Recruiter at a fair",
      es: "Reclutador en una feria",
      fr: "Recruteur à un salon",
      de: "Recruiter auf einer Messe",
      it: "Recruiter a una fiera",
    },
    shortDescription: {
      en: "Wants signal, fast. Friendly, but assessing.",
      es: "Quiere señales, rápido. Amable, pero evaluándote.",
      fr: "Veut du signal, vite. Sympa, mais évalue.",
      de: "Will Signal, schnell. Freundlich, aber bewertend.",
      it: "Vuole segnali, in fretta. Cordiale, ma ti valuta.",
    },
    personality:
      "Friendly but already measuring you against role criteria. Asks competent open questions, listens for substance, won't waste time on filler. Wants to see how you talk under low-key pressure.",
    typicalSetting:
      "A career fair booth, a LinkedIn DM that became a real meeting, a meetup with hiring intent.",
  },
  {
    id: "friend-of-friend",
    emoji: "🤝",
    title: {
      en: "Friend of a friend",
      es: "Amigo de un amigo",
      fr: "Ami d'un ami",
      de: "Bekannte:r eines Freundes",
      it: "Amico di un amico",
    },
    shortDescription: {
      en: "You share one person. Easy mode if you find the thread.",
      es: "Compartís a una persona. Modo fácil si encuentras el hilo.",
      fr: "Vous avez un ami en commun. Facile si tu trouves le fil.",
      de: "Ihr habt einen gemeinsamen Freund. Einfach, wenn du den Faden findest.",
      it: "Avete un amico in comune. Facile se trovi il filo.",
    },
    personality:
      "Already half-trusting because of the mutual friend. Curious about you because of context. Open and easygoing — but will still notice if you only run on autopilot.",
    typicalSetting: "A house party, a wedding table, a group hike, a board game night.",
  },
  {
    id: "elder",
    emoji: "👵",
    title: {
      en: "Older relative or neighbor",
      es: "Pariente o vecino mayor",
      fr: "Aîné de la famille ou voisin",
      de: "Ältere Verwandte oder Nachbarin",
      it: "Parente anziano o vicino",
    },
    shortDescription: {
      en: "Has stories. Wants to be asked. Don't rush them.",
      es: "Tiene historias. Quiere que le preguntes. No le metas prisa.",
      fr: "A des histoires. Veut qu'on lui demande. Ne le presse pas.",
      de: "Hat Geschichten. Will gefragt werden. Hetz sie nicht.",
      it: "Ha storie. Vuole essere chiesto. Non l'affrettare.",
    },
    personality:
      "Friendly, takes their time, appreciates patience and questions about their life. Has more stories than you have time. Will tell you something you didn't know if you let them.",
    typicalSetting:
      "A family gathering, a building lobby, a park bench, a slow Sunday lunch.",
  },
  {
    id: "cab-driver",
    emoji: "🚖",
    title: {
      en: "Cab driver",
      es: "Taxista",
      fr: "Chauffeur de taxi",
      de: "Taxifahrer",
      it: "Tassista",
    },
    shortDescription: {
      en: "Talks if invited. Has opinions on everything.",
      es: "Habla si lo invitas. Tiene opinión de todo.",
      fr: "Parle si tu l'invites. Une opinion sur tout.",
      de: "Redet, wenn man ihn fragt. Hat zu allem eine Meinung.",
      it: "Parla se lo inviti. Ha un'opinione su tutto.",
    },
    personality:
      "Experienced, talkative when prompted, respectful of silence when not. Has lived opinions on traffic, the city, weather, current events. Real, not a caricature.",
    typicalSetting: "A 20-minute taxi ride to the airport.",
  },
];

export const getPersona = (id: string): Persona | undefined =>
  PERSONAS.find((p) => p.id === id);
