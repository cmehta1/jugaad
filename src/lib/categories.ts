export type Category = {
  id: string;
  label: string;
  hindi: string;
  blurb: string;
  emoji: string;
  /** Tailwind stops for the placeholder artwork on cards with no photo. */
  from: string;
  to: string;
  /**
   * Other words people use for this category when they search. Mirrored in the
   * `categories` table in supabase/schema.sql — change both together.
   */
  synonyms: string[];
};

export const CATEGORIES: Category[] = [
  { id: "ghar",     label: "Ghar",      hindi: "घर",      blurb: "Home & repairs",     emoji: "🏠", from: "#FF7A18", to: "#E0218A", synonyms: ['home','house','repair','furniture','wall','door'] },
  { id: "rasoi",    label: "Rasoi",     hindi: "रसोई",    blurb: "Kitchen & food",     emoji: "🍳", from: "#FFB800", to: "#FF5A36", synonyms: ['kitchen','food','cooking','khana','utensil','gas'] },
  { id: "bijli",    label: "Bijli",     hindi: "बिजली",   blurb: "Power & gadgets",    emoji: "🔌", from: "#3E2BD1", to: "#00B4D8", synonyms: ['power','electricity','current','gadget','light','wifi'] },
  { id: "paani",    label: "Paani",     hindi: "पानी",    blurb: "Water & plumbing",   emoji: "🚿", from: "#00B4D8", to: "#12B886", synonyms: ['water','plumbing','tap','nal','leak','tank'] },
  { id: "mausam",   label: "Mausam",    hindi: "मौसम",    blurb: "Garmi & baarish",    emoji: "🌦️", from: "#12B886", to: "#FFB800", synonyms: ['weather','garmi','heat','summer','baarish','rain','cold'] },
  { id: "gaadi",    label: "Gaadi",     hindi: "गाड़ी",   blurb: "Bikes & cars",       emoji: "🛵", from: "#221B5C", to: "#E0218A", synonyms: ['bike','car','scooter','vehicle','petrol','tyre'] },
  { id: "safety",   label: "Suraksha",  hindi: "सुरक्षा", blurb: "Health & safety",    emoji: "🦺", from: "#E0218A", to: "#7B2FF7", synonyms: ['safety','health','medical','first aid','injury','mosquito'] },
  { id: "paisa",    label: "Paisa",     hindi: "पैसा",    blurb: "Save money",         emoji: "💰", from: "#FFB800", to: "#12B886", synonyms: ['money','save','cheap','budget','free','sasta'] },
  { id: "rozmarra", label: "Rozmarra",  hindi: "रोज़मर्रा", blurb: "Everyday life",    emoji: "✨", from: "#7B2FF7", to: "#FF7A18", synonyms: ['everyday','daily','life','routine'] },
];

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export function categoryOf(id: string): Category {
  return CATEGORY_MAP[id] ?? CATEGORIES[CATEGORIES.length - 1];
}

/** Seeds the ticker in the hero. Real problems, in the words people use. */
export const PROBLEM_PROMPTS = [
  "power cut",
  "leaking tap",
  "mosquito",
  "no fridge",
  "wifi slow",
  "petrol khatam",
  "wobbly table",
  "burnt kadhai",
  "gas cylinder",
  "wet shoes",
  "stripped screw",
  "garmi",
  "water tank overflow",
  "broken chappal",
];
