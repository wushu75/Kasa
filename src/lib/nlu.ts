import type { LanguageId } from "./languages";

export type Intent = "balance" | "send" | "pin" | "status" | "agent" | "thanks" | "greeting";

/** Lower-case, drop tone marks, and map special letters so "kɔ so" and "ko so" both match. */
export function fold(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[ɛɔŋɖƒɣʋ]/g, (c) => ({ ɛ: "e", ɔ: "o", ŋ: "n", ɖ: "d", ƒ: "f", ɣ: "g", ʋ: "v" })[c]!)
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

type Lexicon = Partial<Record<Intent | "yes" | "no", string[]>>;

/** Understood in every language: Ghanaian callers mix English and Pidgin into all of them. */
const SHARED: Lexicon = {
  balance: ["balance", "how much dey", "how much is on", "how much is in", "how much do i have", "how much i get", "how much money", "how much i have", "check my account", "check my momo"],
  send: ["send", "transfer", "pay", "give"],
  pin: ["pin", "password", "secret code"],
  status: ["reach*", "status", "transaction", "gone through", "go through", "went through", "arriv*", "receiv*", "pending", "i sent", "wey i send", "reference", "failed"],
  agent: ["agent", "human", "person", "customer care", "officer", "somebody", "complain*", "fraud", "scam*", "stole*"],
  thanks: ["thank you", "thanks", "bye", "goodbye", "that is all", "thats all"],
  greeting: ["hello", "hi", "good morning", "good afternoon", "good evening", "chale", "how far"],
  yes: ["yes", "yeah", "yep", "yh", "ok", "okay", "sure", "go ahead", "proceed", "confirm", "correct", "do am", "send am", "send it", "please do"],
  no: ["nope", "cancel", "stop", "dont", "wait", "never mind", "leave am"],
};

const LOCAL: Record<LanguageId, Lexicon> = {
  eng: {},
  pcm: {},
  twi: {
    balance: ["sika a ɛwɔ", "ɛwɔ me momo", "sika ahe na", "me sika", "aka sɛn", "hwɛ me momo"],
    send: ["mede", "kɔma", "fa kɔma", "soma sika", "mane"],
    pin: ["werɛ afi*", "werɛ firi"],
    status: ["aduru*", "duruu*", "mede kɔmaa", "ankɔ", "nsa aka"],
    agent: ["odwumayɛni", "dwumayɛni", "obi a", "kasa kyerɛ obi", "awifoɔ", "wɔabɔ me krɔno"],
    thanks: ["medaase", "meda wo ase", "nante yie", "ɛyɛ ara"],
    greeting: ["maakye", "maaha", "maadwo", "ɛte sɛn"],
    yes: ["aane", "yiw", "kɔ so", "yoo", "ɛyɛ"],
    no: ["daabi", "gyae", "mempɛ"],
  },
  fat: {
    balance: ["sika a ɔwɔ", "ɔwɔ mo momo", "sika ahen na", "mo sika", "hwɛ mo momo"],
    send: ["medze", "kɔma", "soma sika", "mane"],
    pin: ["werɛ efir*", "werɛ afir*"],
    status: ["oeduru*", "eduru*", "aduru*", "medze kɔmaa", "nsa aka"],
    agent: ["edwumayɛnyi", "obi a", "ewifo"],
    thanks: ["medaase", "meda wo ase", "nantsew yie"],
    greeting: ["maakye", "maaha", "maadwo", "ɔtse dɛn"],
    yes: ["nyew", "aane", "kɔ do", "yoo"],
    no: ["oho", "daabi", "gyae", "mempɛ"],
  },
  gaa: {
    balance: ["shika ni yɔɔ", "yɔɔ mi momo", "mi shika", "shika enyiɛ yɔɔ"],
    send: ["mikɛ", "aha", "maje", "kɛha", "kɛmaje"],
    pin: ["mihiɛ ekpa", "hiɛ ekpa"],
    status: ["eshɛ*", "mikɛha", "enine shɛ", "nine shɛ"],
    agent: ["nitsulɔ", "mɔ ko", "julɔ*"],
    thanks: ["oyiwaladɔŋŋ", "oyiwala dɔŋŋ", "oyiwala*"],
    greeting: ["ojekoo", "oshwie", "minŋaabo", "te oyɔɔ tɛŋŋ"],
    yes: ["hɛɛ", "hee", "yaa nɔ", "yoo"],
    no: ["daabi", "dabi", "kpa", "misumɔɔɔ"],
  },
  ewe: {
    balance: ["ga si le", "le nye momo", "ga nenie le", "nye ga"],
    send: ["maɖo", "ɖo ga", "ɖe ga", "ɖo"],
    pin: ["meŋlɔ", "ŋlɔ be"],
    status: ["wòɖo", "ɖo esi*", "ga si meɖo", "meɖo ga"],
    agent: ["dɔwɔla", "ame aɖe", "fiafi*"],
    thanks: ["akpe", "hede nyuie"],
    greeting: ["ŋdi", "ŋdɔ", "fiɛ̃", "ɛfɔ̃a"],
    yes: ["ɛ̃", "ee", "yi edzi", "yoo", "enyo"],
    no: ["ao", "dzudzɔ", "tɔ te", "nyemedi"],
  },
};

const FOLDED = Object.fromEntries(
  Object.entries(LOCAL).map(([lang, lex]) => {
    const keys = new Set([...Object.keys(SHARED), ...Object.keys(lex)]) as Set<keyof Lexicon>;
    return [lang, Object.fromEntries([...keys].map((k) => [k, [...(lex[k] ?? []), ...(SHARED[k] ?? [])].map((p) => (p.endsWith("*") ? ` ${fold(p)}` : ` ${fold(p)} `))]))];
  }),
) as Record<LanguageId, Record<keyof Lexicon, string[]>>;

function has(folded: string, language: LanguageId, key: keyof Lexicon) {
  const padded = ` ${folded} `;
  return FOLDED[language][key].some((p) => padded.includes(p));
}

/** Most specific first: "the money I sent" must not start a new transfer. */
const ORDER: Intent[] = ["agent", "pin", "status", "balance", "send", "thanks", "greeting"];

export function detectIntent(text: string, language: LanguageId): Intent | null {
  const folded = fold(text);
  return ORDER.find((intent) => has(folded, language, intent)) ?? null;
}

export function detectAnswer(text: string, language: LanguageId): "yes" | "no" | null {
  const folded = fold(text);
  // "no" and "nɔ" are everyday words in Twi, Fante and Ga, so English "no" only
  // counts when it opens the reply.
  if (/^no\b/.test(folded) || has(folded, language, "no")) return "no";
  if (has(folded, language, "yes")) return "yes";
  return null;
}

const UNITS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/** Common round amounts in each language, folded. */
const LOCAL_AMOUNTS: Record<LanguageId, Record<string, number>> = {
  eng: {},
  pcm: {},
  twi: { enum: 5, edu: 10, aduonu: 20, aduasa: 30, aduanan: 40, aduonum: 50, oha: 100, ahaanu: 200, ahanu: 200, ahaasa: 300, ahasa: 300, ahanan: 400, ahanum: 500, apem: 1000 },
  fat: { enum: 5, edu: 10, eduonu: 20, eduasa: 30, eduanan: 40, eduonum: 50, oha: 100, ahaebien: 200, ahaasa: 300, ahanan: 400, ahanum: 500, apem: 1000 },
  gaa: { enumo: 5, nyonma: 10, oha: 100, akpe: 1000 },
  ewe: { ato: 5, ewo: 10, blaeve: 20, blaeto: 30, blaene: 40, blaato: 50, alafa: 100, akpe: 1000 },
};

const PHONE = /(?:\+?233|0)[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/;

export function extractPhone(text: string) {
  const m = text.match(PHONE)?.[0].replace(/\D/g, "");
  return m ? m.replace(/^233/, "0") : null;
}

export function extractAmount(text: string, language: LanguageId): number | null {
  const clean = text.replace(PHONE, " ");
  const digits = clean.match(/\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/);
  if (digits) {
    const value = Number(digits[0].replaceAll(",", ""));
    return value > 0 ? value : null;
  }
  const tokens = fold(clean).split(" ");
  const local = tokens.find((t) => t in LOCAL_AMOUNTS[language]);
  if (local) return LOCAL_AMOUNTS[language][local];

  let total = 0;
  let current = 0;
  let started = false;
  for (const t of tokens) {
    if (t in UNITS) { current += UNITS[t]; started = true; }
    else if (t === "hundred") { current = (current || 1) * 100; started = true; }
    else if (t === "thousand") { total += (current || 1) * 1000; current = 0; started = true; }
    else if (started && t !== "and") break;
  }
  return started ? total + current : null;
}

const RECIPIENT_MARKERS: Record<LanguageId, string[]> = {
  eng: [],
  pcm: [],
  twi: ["kɔma", "kɔmaa", "ma", "brɛ"],
  fat: ["kɔma", "kɔmaa", "ma", "brɛ"],
  gaa: ["aha", "kɛha", "ha", "mikɛha"],
  ewe: ["ɖe", "na"],
};
const NOT_NAMES = new Set(
  ["me", "my", "the", "a", "an", "him", "her", "them", "am", "money", "cedis", "cedi", "ghana", "ghs", "gh", "please", "abeg", "now", "today", "for", "from", "on", "it", "number", "this", "someone", "somebody", "momo", "account", "send", "pay", "transfer", "know", "make", "do", "check", "sika", "sidi", "no", "la", "le", "ga", "shika", "nye", "wo", "mi", "and", "of"].map(fold),
);

const titleCase = (w: string) => w.charAt(0).toLocaleUpperCase() + w.slice(1);

function takeName(words: string[]) {
  const name: string[] = [];
  for (const w of words) {
    const f = fold(w);
    if (!f || /\d/.test(w) || NOT_NAMES.has(f) || f in UNITS || f === "hundred" || f === "thousand") break;
    name.push(titleCase(w));
    if (name.length === 3) break;
  }
  return name.length ? name.join(" ") : null;
}

export function extractRecipient(text: string, language: LanguageId): string | null {
  const phone = extractPhone(text);
  if (phone) return phone;
  const words = text.replace(/[^\p{L}\p{M}\p{N}\s'’-]/gu, " ").split(/\s+/).filter(Boolean);
  const markers = new Set([...RECIPIENT_MARKERS[language], "to", "give"].map(fold));
  for (let i = 0; i < words.length; i++) {
    if (!markers.has(fold(words[i]))) continue;
    const name = takeName(words.slice(i + 1));
    if (name) return name;
  }
  // "Send Ama 20 cedis": only a name when an amount follows it.
  for (let i = 0; i < words.length; i++) {
    if (!["send", "pay"].includes(fold(words[i]))) continue;
    const name = takeName(words.slice(i + 1));
    const next = name && words[i + 1 + name.split(" ").length];
    if (next && (/\d/.test(next) || /^(gh|ghs|ghc)$/i.test(next) || fold(next) in UNITS)) return name;
  }
  return null;
}

/** A reply to "who should I send it to?" is often just a name. */
export function bareName(text: string) {
  const words = text.replace(/[^\p{L}\p{M}\s'’-]/gu, " ").split(/\s+/).filter(Boolean);
  return words.length <= 4 ? takeName(words) : null;
}

const DIGIT_WORDS = "(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)";
const PIN_DIGITS = /\b\d(?:[\s-]?\d){3,5}\b/g;
const PIN_WORDS = new RegExp(`\\b${DIGIT_WORDS}(?:[\\s,-]+${DIGIT_WORDS}){3,5}\\b`, "gi");

/** Remove anything that looks like a spoken or typed PIN before it is stored. */
export function redactPin(text: string, pinContext: boolean) {
  if (!pinContext && !/\bpin\b/i.test(text)) return { text, redacted: false };
  const safe = text.replace(PIN_DIGITS, "••••").replace(PIN_WORDS, "••••");
  return { text: safe, redacted: safe !== text };
}
