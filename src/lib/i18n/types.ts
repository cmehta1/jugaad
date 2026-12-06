/**
 * The UI strings that get translated.
 *
 * Deliberately not every string in the app: /admin is read by three people who
 * all read English, and translating it would mean maintaining seven copies of
 * wording nobody sees. This covers what a visitor actually reads — the hero,
 * the feed, a card, the submit flow and the footer.
 *
 * Jugaad *content* is not translated. It is written in the register people
 * speak at home, Hinglish and Devanagari mixed, and machine-translating
 * instructions — where a mistranslated warning is a safety problem — would be
 * worse than leaving it in the language it was written in.
 */
export type Dict = {
  // header + nav
  leaderboard: string;
  addJugaad: string;
  signIn: string;
  myJugaads: string;
  signOut: string;
  yourAccount: string;
  language: string;

  // hero
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;      // {count} is replaced with the number
  searchPlaceholder: string;
  searchLabel: string;
  findHack: string;
  haveOne: string;
  addYourJugaad: string;

  // feed
  jugaadOfTheDay: string;
  allJugaads: string;
  filteredFeed: string;
  jugaadsFor: string;        // {q}
  results: string;
  result: string;
  loadMore: string;
  loading: string;
  showingOf: string;         // {shown} {total}
  thatIsAll: string;         // {total}
  noMore: string;
  loadFailed: string;

  // card
  upvote: string;
  tried: string;
  triedIt: string;
  share: string;
  readFull: string;
  by: string;

  // the recipe sections on a jugaad page
  kahan: string;
  saman: string;
  kaise: string;
  kyun: string;
  kabNahi: string;
  saavdhani: string;

  // footer
  builtBy: string;
  footerLine: string;
};

export const LOCALES = ["en", "hi", "mr", "bn", "ta", "te", "gu"] as const;
export type Locale = (typeof LOCALES)[number];

/** Shown in the switcher, each in its own script. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
  bn: "বাংলা",
  ta: "தமிழ்",
  te: "తెలుగు",
  gu: "ગુજરાતી",
};

/** Scripts that need the Devanagari-capable face rather than the display one. */
export const INDIC: Locale[] = ["hi", "mr", "bn", "ta", "te", "gu"];
