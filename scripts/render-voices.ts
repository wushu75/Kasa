import "dotenv/config";
import { initialState, respond } from "../src/lib/dialogue";
import { LANGUAGE_IDS } from "../src/lib/languages";
import { greetingFor } from "../src/lib/phrases";
import { SCENARIOS } from "../src/lib/scenarios";
import { speechConfigured, synthesize, type Speaker } from "../src/lib/speech";

/** Renders the greetings and every sample call ahead of time, so they play instantly. */
async function main() {
  if (!speechConfigured()) {
    console.error("Set KHAYA_API_KEY in .env first.");
    process.exit(1);
  }
  for (const language of LANGUAGE_IDS) {
    const lines: [string, Speaker][] = [[greetingFor(language).text, "agent"]];
    for (const scenario of SCENARIOS) {
      let state = initialState();
      for (const text of scenario.lines[language]) {
        const turn = respond(text, language, state, () => "KS-0000-0000");
        state = turn.state;
        lines.push([text, "customer"], [turn.reply.text, "agent"]);
      }
    }
    for (const [text, speaker] of lines) await synthesize(text, language, speaker);
    console.log(`${language}: ${lines.length} lines ready`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
