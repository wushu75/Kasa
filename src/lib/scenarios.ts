import type { LanguageId } from "./languages";

export type ScenarioId = "balance" | "send" | "pin" | "status";
export type ScenarioLine = { text: string; english: string };
export type Scenario = { id: ScenarioId; title: string; detail: string; english: string[]; lines: Record<LanguageId, string[]> };

/** What a sample caller says. Kasa's side is never scripted: the dialogue engine answers. */
export const SCENARIOS: Scenario[] = [
  {
    id: "balance",
    title: "Check MoMo balance",
    detail: "Answered in one turn",
    english: ["I want to know how much is on my MoMo."],
    lines: {
      twi: ["Mepɛ sɛ mehunu sika a ɛwɔ me MoMo so."],
      fat: ["Mepɛ dɛ muhu sika a ɔwɔ mo MoMo do."],
      gaa: ["Miitao ni male shika ni yɔɔ mi-MoMo lɛ nɔ."],
      ewe: ["Medi be manya ga si le nye MoMo dzi."],
      pcm: ["Abeg, how much dey my MoMo inside?"],
      eng: ["Please, I want to know how much is on my MoMo."],
    },
  },
  {
    id: "send",
    title: "Send money",
    detail: "Repeats the details before it moves money",
    english: ["I want to send GH₵200 to Ama Mensah.", "Yes, go ahead."],
    lines: {
      twi: ["Mepɛ sɛ mede GH₵200 kɔma Ama Mensah.", "Aane, kɔ so."],
      fat: ["Mepɛ dɛ medze GH₵200 kɔma Ama Mensah.", "Nyew, kɔ do."],
      gaa: ["Miitao ni mikɛ GH₵200 aha Ama Mensah.", "Hɛɛ, yaa nɔ."],
      ewe: ["Medi be maɖo GH₵200 ɖe Ama Mensah.", "Ɛ̃, yi edzi."],
      pcm: ["I wan send GH₵200 give Ama Mensah.", "Yes, do am."],
      eng: ["Please, I want to send GH₵200 to Ama Mensah.", "Yes, go ahead."],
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
    english: ["The money I sent to Kofi, has it reached him?"],
    lines: {
      twi: ["Sika a mede kɔmaa Kofi no, aduru ne nkyɛn?"],
      fat: ["Sika a medze kɔmaa Kofi no, oeduru ne nkyɛn?"],
      gaa: ["Shika ni mikɛha Kofi lɛ, ani eshɛ edɛŋ?"],
      ewe: ["Ga si meɖo ɖe Kofi la, ɖe wòɖo esia?"],
      pcm: ["The money wey I send Kofi, e reach am?"],
      eng: ["The money I sent to Kofi, has it reached him?"],
    },
  },
];

/** English meaning of a sample line, so the transcript can show it. */
export function englishForSample(language: LanguageId, text: string): string | null {
  if (language === "eng") return null;
  for (const s of SCENARIOS) {
    const i = s.lines[language].indexOf(text);
    if (i >= 0) return s.english[i];
  }
  return null;
}
