import { initialState, respond } from "./dialogue";
import type { LanguageId } from "./languages";
import { englishForSample, SCENARIOS } from "./scenarios";

let seed = 57;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)];

/** Dashboard samples add their own hand-overs below, so these are the calls Kasa finishes itself. */
const CALLS = SCENARIOS.filter((s) => s.id !== "agent" && s.id !== "greeting");
const MIX: LanguageId[] = ["twi", "twi", "twi", "twi", "pcm", "pcm", "pcm", "eng", "eng", "gaa", "gaa", "ewe", "ewe", "fat", "fat"];
const HANDOFF: Record<LanguageId, string> = { twi: "Mepɛ customer care.", fat: "Mepɛ customer care.", gaa: "Miitao customer care.", ewe: "Medi customer care.", pcm: "Abeg, I wan talk to person.", eng: "Please let me speak to a person." };

/** Example calls for the dashboard, spread over the last two weeks. */
export function sampleCalls(count = 48) {
  seed = 57;
  const now = Date.now();
  return Array.from({ length: count }, () => {
    const language = pick(MIX);
    const scenario = pick(CALLS);
    const kind = random();
    const lines = [...scenario.lines[language]];
    if (kind < 0.12) lines.splice(1, lines.length, HANDOFF[language]);
    else if (kind < 0.2 && lines.length > 1) lines.length = 1;

    const startedAt = now - Math.floor(random() ** 1.4 * 13.5 * 86_400_000) - 600_000;
    let state = initialState();
    let topic = null as string | null;
    let outcome = "open";
    const messages = lines.flatMap((line, n) => {
      const turn = respond(line, language, state, () => `KS-${1000 + Math.floor(random() * 9000)}-${1000 + Math.floor(random() * 9000)}`);
      state = turn.state;
      topic ??= turn.topic;
      outcome = turn.outcome;
      const at = startedAt + n * 14_000;
      return [
        { role: "customer", text: turn.customer, english: englishForSample(language, line), source: "scenario", createdAt: new Date(at) },
        { role: "agent", text: turn.reply.text, english: turn.reply.english, source: "agent", createdAt: new Date(at + 4_000) },
      ];
    });
    return { language, topic, outcome, state: JSON.stringify(state), createdAt: new Date(startedAt), messages };
  });
}
