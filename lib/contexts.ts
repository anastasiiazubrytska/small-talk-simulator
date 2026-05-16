import type { Locale } from "./i18n";

type LocalizedString = Record<Locale, string>;

export type SmallTalkContext = {
  id: string;
  emoji: string;
  /** Localized card title (shown in UI). */
  title: LocalizedString;
  /** Localized one-liner shown under the title. */
  shortDescription: LocalizedString;
  /** English description of the scene — used in the Gemini prompt. */
  setting: string;
  /** English description of the partner persona — used in the Gemini prompt. */
  partnerRole: string;
  /** English description of the user's goal — used in the Gemini prompt. */
  goal: string;
};

export const CONTEXTS: SmallTalkContext[] = [
  {
    id: "neighbor-hallway",
    emoji: "🏠",
    title: {
      en: "Neighbor in the hallway",
      es: "Vecino en el pasillo",
      fr: "Voisin dans le couloir",
      de: "Nachbar im Hausflur",
      it: "Vicino nel corridoio",
    },
    shortDescription: {
      en: "You step out of your apartment. A neighbor is by the elevator. 30 seconds, max.",
      es: "Sales del piso. Un vecino está junto al ascensor. 30 segundos como mucho.",
      fr: "Tu sors de chez toi. Un voisin est près de l'ascenseur. 30 secondes max.",
      de: "Du verlässt deine Wohnung. Ein Nachbar steht am Aufzug. Maximal 30 Sekunden.",
      it: "Esci di casa. Un vicino è vicino all'ascensore. Massimo 30 secondi.",
    },
    setting:
      "You just stepped out of your apartment and ran into a neighbor by the elevator. They look friendly but you don't know them well. The interaction will last about 30 seconds — until the elevator arrives.",
    partnerRole: "a neighbor who lives on your floor, polite but a bit in a hurry",
    goal: "Have a brief, warm exchange without it feeling forced.",
  },
  {
    id: "office-kitchen",
    emoji: "☕",
    title: {
      en: "Colleague in the office kitchen",
      es: "Compañero en la cocina de la oficina",
      fr: "Collègue dans la cuisine du bureau",
      de: "Kollege in der Büroküche",
      it: "Collega nella cucina dell'ufficio",
    },
    shortDescription: {
      en: "Refilling coffee. Someone you've seen but never spoken to walks in.",
      es: "Rellenando café. Entra alguien que has visto pero con quien nunca hablaste.",
      fr: "Tu prends un café. Quelqu'un que tu as vu mais jamais salué entre.",
      de: "Du machst dir Kaffee. Jemand, den du nur vom Sehen kennst, kommt rein.",
      it: "Stai prendendo il caffè. Entra qualcuno che hai visto ma con cui non hai mai parlato.",
    },
    setting:
      "You're refilling your coffee in the office kitchen. A colleague from another team — someone you've seen but never spoken to — walks in and starts making tea.",
    partnerRole: "a colleague from a different team, mid-30s, approachable but reserved",
    goal: "Make a small genuine connection that could lead to future conversations.",
  },
  {
    id: "networking-event",
    emoji: "🥂",
    title: {
      en: "Networking event",
      es: "Evento de networking",
      fr: "Événement networking",
      de: "Networking-Event",
      it: "Evento di networking",
    },
    shortDescription: {
      en: "A professional meetup. Someone is standing alone by the snacks.",
      es: "Un encuentro profesional. Alguien está solo junto a los aperitivos.",
      fr: "Un meetup pro. Quelqu'un est seul près des amuse-bouches.",
      de: "Ein Branchen-Meetup. Jemand steht allein bei den Snacks.",
      it: "Un meetup professionale. Qualcuno è da solo vicino agli snack.",
    },
    setting:
      "You're at a professional meetup. You spot someone standing alone near the snack table. You decide to approach them.",
    partnerRole: "another attendee at the event, also feeling slightly awkward to be there alone",
    goal: "Start a conversation that could become a real professional connection.",
  },
  {
    id: "first-date",
    emoji: "💞",
    title: {
      en: "First date at a restaurant",
      es: "Primera cita en un restaurante",
      fr: "Premier rendez-vous au restaurant",
      de: "Erstes Date im Restaurant",
      it: "Primo appuntamento al ristorante",
    },
    shortDescription: {
      en: "You sit down. Menus in your hands. The first ten seconds matter.",
      es: "Os sentáis. El menú en las manos. Los primeros diez segundos pesan.",
      fr: "Vous vous asseyez. Les menus en main. Les dix premières secondes comptent.",
      de: "Ihr setzt euch. Speisekarten in der Hand. Die ersten zehn Sekunden zählen.",
      it: "Vi sedete. Il menu in mano. I primi dieci secondi contano.",
    },
    setting:
      "You just sat down for a first date in a casual restaurant. You ordered drinks. Menus are open. The first few minutes set the tone for the whole evening.",
    partnerRole: "your date, met online, slightly nervous but trying to be playful",
    goal: "Open the conversation in a way that lowers tension and shows genuine curiosity.",
  },
  {
    id: "coffee-shop-queue",
    emoji: "🥐",
    title: {
      en: "In the coffee shop queue",
      es: "En la cola de la cafetería",
      fr: "Dans la file du café",
      de: "In der Schlange im Café",
      it: "In coda al bar",
    },
    shortDescription: {
      en: "Long line. The person behind you sighs. Eye contact happens.",
      es: "Cola larga. La persona detrás suspira. Os miráis.",
      fr: "Longue file. La personne derrière soupire. Vos regards se croisent.",
      de: "Lange Schlange. Die Person hinter dir seufzt. Blickkontakt entsteht.",
      it: "Coda lunga. La persona dietro sospira. Vi guardate.",
    },
    setting:
      "You're in a long line at a busy coffee shop. The person behind you audibly sighs about the wait. You catch each other's eye.",
    partnerRole: "another customer about your age, also slightly impatient but friendly-looking",
    goal: "Turn the shared annoyance into a brief, easy exchange.",
  },
  {
    id: "taxi-driver",
    emoji: "🚕",
    title: {
      en: "Taxi or Uber ride",
      es: "En el taxi o Uber",
      fr: "Dans le taxi ou Uber",
      de: "Im Taxi oder Uber",
      it: "In taxi o Uber",
    },
    shortDescription: {
      en: "Twenty minutes to the airport. The driver asks how your day went.",
      es: "Veinte minutos hasta el aeropuerto. El conductor pregunta cómo fue tu día.",
      fr: "Vingt minutes jusqu'à l'aéroport. Le chauffeur te demande comment s'est passée ta journée.",
      de: "Zwanzig Minuten zum Flughafen. Der Fahrer fragt, wie dein Tag war.",
      it: "Venti minuti fino all'aeroporto. L'autista chiede com'è andata la giornata.",
    },
    setting:
      "You're in a taxi heading to the airport. About twenty minutes to go. The driver glances at you in the rearview mirror and asks how your day has been.",
    partnerRole: "an experienced taxi driver, mid-50s, talkative when invited, respectful when not",
    goal: "Sound human and warm, not transactional, without oversharing.",
  },
  {
    id: "friend-party",
    emoji: "🎉",
    title: {
      en: "Friend's party (you only know the host)",
      es: "Fiesta de un amigo (solo conoces al anfitrión)",
      fr: "Soirée d'un ami (tu ne connais que l'hôte)",
      de: "Party einer Freundin (du kennst nur sie)",
      it: "Festa di un amico (conosci solo chi ospita)",
    },
    shortDescription: {
      en: "You walked in with a bottle. Strangers everywhere. Someone smiles at you.",
      es: "Has entrado con una botella. Solo desconocidos. Alguien te sonríe.",
      fr: "Tu es entré avec une bouteille. Que des inconnus. Quelqu'un te sourit.",
      de: "Du kommst mit einer Flasche an. Lauter Fremde. Jemand lächelt dich an.",
      it: "Sei entrato con una bottiglia. Tutti sconosciuti. Qualcuno ti sorride.",
    },
    setting:
      "You arrived at a house party your friend is hosting. You only know the host, and she's in the kitchen. Strangers are mingling in the living room. Someone catches your eye and smiles.",
    partnerRole: "another guest, friendly, also doesn't seem to know many people here",
    goal: "Start a conversation that goes beyond 'how do you know the host'.",
  },
  {
    id: "haircut",
    emoji: "💈",
    title: {
      en: "In the hairdresser's chair",
      es: "En la silla de la peluquería",
      fr: "Dans le fauteuil du coiffeur",
      de: "Beim Friseur im Stuhl",
      it: "Sulla poltrona del parrucchiere",
    },
    shortDescription: {
      en: "Cape on. They ask 'so how have you been?' as the scissors come out.",
      es: "Te ponen la capa. Te preguntan «¿qué tal todo?» mientras sacan las tijeras.",
      fr: "Cape mise. On te demande « alors, ça va ? » pendant qu'on prend les ciseaux.",
      de: "Umhang um. Sie fragen 'Na, wie geht's?' — die Schere kommt raus.",
      it: "Mantellina addosso. Ti chiedono «come va?» mentre prendono le forbici.",
    },
    setting:
      "You just sat down in the hairdresser's chair. They've put the cape on you and started prepping. They ask the classic small talk opener: 'So, how have you been?'",
    partnerRole: "your regular-ish hairdresser, chatty but reads the room well",
    goal: "Give an answer that opens the door for an interesting 20-minute conversation, not a transactional one.",
  },
];

export const getContext = (id: string): SmallTalkContext | undefined =>
  CONTEXTS.find((c) => c.id === id);
