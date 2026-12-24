import type { LanguageId } from "./languages";

export type ScenarioId = "balance" | "send" | "pin" | "status" | "agent" | "greeting";
export type Scenario = { id: ScenarioId; title: string; detail: string; english: string[]; lines: Record<LanguageId, string[]> };

/** Who the sample caller sends money to, in each language. "{name}" in the lines below becomes this. */
const RECIPIENT: Record<LanguageId, string> = {
  twi: "Ama Mensah", fat: "Efua Quansah", gaa: "Naa Lamptey", ewe: "Selorm Agbeko", pcm: "Kwame Owusu", eng: "Akosua Frimpong",
};

/**
 * What a sample caller says. Kasa's side is never scripted: the dialogue engine answers.
 * Callers mix in English the way people do. Have native speakers review these with phrases.ts.
 */
const SCRIPTS: Scenario[] = [
  {
    id: "balance",
    title: "Check MoMo balance",
    detail: "Answers straight away, then says goodbye",
    english: ["Please, I want to see the balance on my MoMo.", "No, thank you."],
    lines: {
      twi: ["Mepa wo kyɛw, mepɛ sɛ mehunu balance a ɛwɔ me MoMo so.", "Daabi, medaase."],
      fat: ["Mepa wo kyɛw, mepɛ dɛ muhu balance a ɔwɔ mo MoMo do.", "Daabi, medaase."],
      gaa: ["Ofainɛ, miitao ni male balance ni yɔɔ mi-MoMo lɛ nɔ.", "Daabi, oyiwaladɔŋŋ."],
      ewe: ["Taflatse, medi be manya balance si le nye MoMo dzi.", "Ao, akpe."],
      pcm: ["Chale, abeg, how much dey my MoMo inside?", "No, thank you."],
      eng: ["Please, I want to check my MoMo balance.", "No, thank you."],
    },
  },
  {
    id: "send",
    title: "Send money to someone",
    detail: "Caller changes the amount. Kasa checks again",
    english: ["I want to send GH₵200 to {name}.", "Sorry, make it GH₵250.", "Yes, go ahead."],
    lines: {
      twi: ["Mepɛ sɛ mede GH₵200 kɔma {name}.", "Oh sorry, yɛ no GH₵250.", "Aane, kɔ so."],
      fat: ["Mepɛ dɛ medze GH₵200 kɔma {name}.", "Oh sorry, yɛ no GH₵250.", "Nyew, kɔ do."],
      gaa: ["Miitao ni mikɛ GH₵200 aha {name}.", "Oh sorry, make it GH₵250.", "Hɛɛ, yaa nɔ."],
      ewe: ["Medi be maɖo GH₵200 ɖe {name}.", "Oh sorry, make it GH₵250.", "Ɛ̃, yi edzi."],
      pcm: ["Chale, I wan send GH₵200 give {name}.", "Oh sorry, make am GH₵250.", "Yes, do am."],
      eng: ["Please, I want to send GH₵200 to {name}.", "Oh sorry, make it GH₵250.", "Yes, go ahead."],
    },
  },
  {
    id: "pin",
    title: "Forgot PIN",
    detail: "Never asks the caller for the PIN",
    english: ["I have forgotten my PIN.", "Yes, please send it."],
    lines: {
      twi: ["Me werɛ afi me PIN.", "Aane, mesrɛ wo."],
      fat: ["Mo werɛ efir mo PIN.", "Nyew, mesrɛ wo."],
      gaa: ["Mihiɛ ekpa mi-PIN lɛ nɔ.", "Hɛɛ, ofainɛ."],
      ewe: ["Meŋlɔ nye PIN be.", "Ɛ̃, taflatse."],
      pcm: ["Chale, I forget my MoMo PIN.", "Yes, send am."],
      eng: ["Please, I have forgotten my PIN.", "Yes, please send it."],
    },
  },
  {
    id: "status",
    title: "Transaction status",
    detail: "Finds the last transfer and its reference",
    english: ["The money I sent to Kofi, has it reached him?", "Okay, thank you."],
    lines: {
      twi: ["Sika a mede kɔmaa Kofi no, aduru ne nkyɛn?", "Yoo, medaase."],
      fat: ["Sika a medze kɔmaa Kofi no, oeduru ne nkyɛn?", "Yoo, medaase."],
      gaa: ["Shika ni mikɛha Kofi lɛ, ani eshɛ edɛŋ?", "Yoo, oyiwaladɔŋŋ."],
      ewe: ["Ga si meɖo ɖe Kofi la, ɖe wòɖo esia?", "Yoo, akpe."],
      pcm: ["The money wey I send Kofi, e reach am?", "Okay, thank you."],
      eng: ["The money I sent to Kofi, has it reached him?", "Okay, thank you."],
    },
  },
  {
    id: "agent",
    title: "Talk to a human agent",
    detail: "Hands over as soon as the caller asks",
    english: ["Good morning!", "Please, I want to talk to customer care. Someone has taken GH₵80 from my wallet."],
    lines: {
      twi: ["Maakye!", "Mepa wo kyɛw, mepɛ sɛ mekasa kyerɛ customer care. Obi ayi GH₵80 afiri me wallet mu."],
      fat: ["Maakye!", "Mepa wo kyɛw, mepɛ dɛ mekasa kyerɛ customer care. Obi eyi GH₵80 efi mo wallet mu."],
      gaa: ["Ojekoo!", "Ofainɛ, miitao ni mikɛ customer care wie. Mɔ ko jie GH₵80 kɛjɛ mi-wallet lɛ mli."],
      ewe: ["Ŋdi!", "Taflatse, medi be maƒo nu kple customer care. Ame aɖe ɖe GH₵80 le nye wallet me."],
      pcm: ["Chale, good morning!", "Abeg, I wan talk to customer care. Somebody comot GH₵80 from my wallet."],
      eng: ["Good morning!", "Please, I want to talk to customer care. Someone has taken GH₵80 from my wallet."],
    },
  },
  {
    id: "greeting",
    title: "Simple greeting",
    detail: "Kasa greets the caller back",
    english: ["Good morning! How are you?", "No, thank you."],
    lines: {
      twi: ["Maakye! Ɛte sɛn?", "Daabi, medaase."],
      fat: ["Maakye! Ɔtse dɛn?", "Daabi, medaase."],
      gaa: ["Ojekoo! Te oyɔɔ tɛŋŋ?", "Daabi, oyiwaladɔŋŋ."],
      ewe: ["Ŋdi na wò! Ɛfɔ̃a?", "Ao, akpe."],
      pcm: ["Chale, good morning! How far?", "No, thank you."],
      eng: ["Good morning! How are you?", "No, thank you."],
    },
  },
];

const withName = (text: string, language: LanguageId) => text.replace("{name}", RECIPIENT[language]);

export const SCENARIOS: Scenario[] = SCRIPTS.map((s) => ({
  ...s,
  lines: Object.fromEntries(Object.entries(s.lines).map(([id, lines]) => [id, lines.map((l) => withName(l, id as LanguageId))])) as Scenario["lines"],
}));

/** One-tap answers when Kasa asks whether to send the money. */
export const CONFIRM_ANSWERS: Record<LanguageId, { yes: string; no: string }> = {
  twi: { yes: "Aane, kɔ so.", no: "Daabi, gyae." },
  fat: { yes: "Nyew, kɔ do.", no: "Daabi, gyae." },
  gaa: { yes: "Hɛɛ, yaa nɔ.", no: "Daabi, kpa." },
  ewe: { yes: "Ɛ̃, yi edzi.", no: "Ao, dzudzɔ." },
  pcm: { yes: "Yes, do am.", no: "No, stop am." },
  eng: { yes: "Yes, go ahead.", no: "No, stop." },
};

/** English meaning of a line we wrote, so the transcript can show it. */
export function englishForSample(language: LanguageId, text: string): string | null {
  if (language === "eng") return null;
  if (text === CONFIRM_ANSWERS[language].yes) return "Yes, go ahead.";
  if (text === CONFIRM_ANSWERS[language].no) return "No, stop.";
  for (const s of SCENARIOS) {
    const i = s.lines[language].indexOf(text);
    if (i >= 0) return withName(s.english[i], language);
  }
  return null;
}
