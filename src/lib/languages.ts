export const LANGUAGE_IDS = ["twi", "fat", "gaa", "ewe", "pcm", "eng"] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

export type Language = {
  id: LanguageId;
  name: string;
  /** What speakers call the language */
  native: string;
  region: string;
  greeting: string;
  /** Letters that are hard to type on a standard keyboard */
  keys: string[];
  /** Browser speech tag. Only set where browsers offer a usable voice/recogniser. */
  browserTag?: string;
  /** BCP 47 tag for the lang attribute */
  htmlLang: string;
};

/** Ids are ISO 639-3 codes, which the speech API uses too. */
export const LANGUAGES: Language[] = [
  { id: "twi", name: "Asante Twi", native: "Asante Twi", region: "Ashanti and across Ghana", greeting: "Akwaaba", keys: ["ɛ", "ɔ"], htmlLang: "tw" },
  { id: "fat", name: "Fante", native: "Mfantse", region: "Central and Western regions", greeting: "Akwaaba", keys: ["ɛ", "ɔ"], htmlLang: "fat" },
  { id: "gaa", name: "Ga", native: "Gã", region: "Greater Accra", greeting: "Atuu", keys: ["ɛ", "ɔ", "ŋ"], htmlLang: "gaa" },
  { id: "ewe", name: "Ewe", native: "Eʋegbe", region: "Volta Region", greeting: "Woezɔ", keys: ["ɛ", "ɔ", "ŋ", "ɖ", "ƒ", "ɣ", "ʋ"], htmlLang: "ee" },
  { id: "pcm", name: "Pidgin", native: "Ghanaian Pidgin", region: "Cities nationwide", greeting: "Chale, welcome", keys: [], browserTag: "en-GH", htmlLang: "en-GH" },
  { id: "eng", name: "Ghanaian English", native: "Ghanaian English", region: "Nationwide", greeting: "You are welcome", keys: [], browserTag: "en-GH", htmlLang: "en-GH" },
];

export function isLanguageId(value: unknown): value is LanguageId {
  return LANGUAGE_IDS.includes(value as LanguageId);
}

export function getLanguage(id: string): Language {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];
}
