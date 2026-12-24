import assert from "node:assert/strict";
import { test } from "node:test";
import { initialState, respond } from "../src/lib/dialogue";
import { LANGUAGE_IDS, type LanguageId } from "../src/lib/languages";
import { toSpeech } from "../src/lib/money";
import { extractAmount, extractRecipient } from "../src/lib/nlu";
import { greetingFor } from "../src/lib/phrases";
import { CONFIRM_ANSWERS, englishForSample, SCENARIOS } from "../src/lib/scenarios";

function call(language: LanguageId, lines: string[]) {
  let state = initialState();
  return lines.map((line) => {
    const turn = respond(line, language, state, () => "KS-1111-2222");
    state = turn.state;
    return turn;
  });
}

for (const language of LANGUAGE_IDS) {
  for (const scenario of SCENARIOS) {
    test(`${language}: ${scenario.id} sample call works`, () => {
      const turns = call(language, scenario.lines[language]);
      const last = turns.at(-1)!;
      assert.ok(turns.length > 1, "a sample is a conversation, not one question");
      assert.equal(turns.find((t) => t.topic)?.topic ?? null, scenario.id === "greeting" ? null : scenario.id);
      assert.equal(last.outcome, scenario.id === "agent" ? "handoff" : "resolved");
      if (scenario.id === "greeting") assert.equal(turns[0].reply.text, greetingFor(language).text);
      if (language !== "eng") for (const line of scenario.lines[language]) assert.doesNotMatch(englishForSample(language, line)!, /[{}]/);
      for (const t of turns) assert.doesNotMatch(t.reply.text, /[{}]/);
      if (scenario.id === "send") {
        const { name } = turns[0].detail!;
        assert.ok(scenario.lines[language][0].includes(name));
        assert.ok(turns[0].detail!.number);
        assert.match(turns[0].reply.text, /GH₵200/);
        assert.ok(turns[1].reply.text.includes("GH₵250") && turns[1].reply.text.includes(name));
        assert.equal(turns[1].state.balance, 1284.5);
        assert.deepEqual(last.detail, { kind: "receipt", amount: "GH₵250", name, number: turns[0].detail!.number, balance: "GH₵1,034.50", ref: "KS-1111-2222" });
      }
    });
  }
}

for (const language of LANGUAGE_IDS) {
  test(`${language}: one-tap answers send and cancel`, () => {
    const start = "send 50 to Ama";
    assert.equal(call(language, [start, CONFIRM_ANSWERS[language].yes])[1].detail?.kind, "receipt");
    const cancelled = call(language, [start, CONFIRM_ANSWERS[language].no])[1];
    assert.equal(cancelled.state.balance, 1284.5);
    assert.equal(cancelled.state.pending, null);
  });
}

test("a first name is matched to one saved contact", () => {
  assert.match(call("eng", ["send Ama 20 cedis"])[0].reply.text, /GH₵20 to Ama Mensah/);
  assert.equal(call("eng", ["send 20 to Yaw"])[0].detail!.name, "Yaw");
});

test("send asks for missing details, then confirms", () => {
  const t = call("eng", ["I want to send money", "Yaw Boateng", "fifty cedis", "yes"]);
  assert.match(t[0].reply.text, /Who should/);
  assert.match(t[1].reply.text, /How much.*Yaw Boateng/);
  assert.match(t[2].reply.text, /GH₵50 to Yaw Boateng/);
  assert.equal(t[3].state.balance, 1234.5);
});

test("a correction is confirmed again and never sent straight away", () => {
  const t = call("eng", ["send 200 to Ama", "no, make it 50"]);
  assert.match(t[1].reply.text, /GH₵50 to Ama/);
  assert.equal(t[1].state.balance, 1284.5);
});

test("cancel and insufficient funds move no money", () => {
  assert.equal(call("twi", ["Mede GH₵20 kɔma Yaw", "Daabi"]).at(-1)!.state.balance, 1284.5);
  assert.match(call("eng", ["send 5000 to Ama"])[0].reply.text, /not enough/);
});

test("PINs are removed before storage", () => {
  assert.equal(call("eng", ["My PIN is 4821"])[0].customer, "My PIN is ••••");
  assert.equal(call("eng", ["my pin is four eight two one"])[0].customer, "my pin is ••••");
  assert.equal(call("eng", ["I forgot my PIN", "4 8 2 1"])[1].customer, "••••");
});

test("typing without special letters works", () => {
  assert.equal(call("twi", ["Me were afi me PIN"])[0].topic, "pin");
  assert.equal(call("twi", ["sika a ewo me momo so"])[0].topic, "balance");
});

test("code-switching works", () => {
  assert.equal(call("twi", ["Me balance yɛ sɛn?"])[0].topic, "balance");
  assert.equal(call("gaa", ["Miitao transaction status"])[0].topic, "status");
});

test("three misses hand over to a person", () => {
  assert.equal(call("eng", ["blue", "green", "purple"]).at(-1)!.outcome, "handoff");
});

test("amounts and recipients", () => {
  assert.equal(extractAmount("send one hundred and fifty cedis to 0244123456", "eng"), 150);
  assert.equal(extractAmount("GH₵1,250.50", "eng"), 1250.5);
  assert.equal(extractAmount("sidi ahanu", "twi"), 200);
  assert.equal(extractRecipient("send 20 to 024 412 3456", "eng"), "0244123456");
  assert.equal(extractRecipient("abeg send ama 20 cedis", "pcm"), "Ama");
  assert.equal(extractRecipient("send Yaw Boateng GH₵50", "eng"), "Yaw Boateng");
  assert.equal(extractRecipient("send money", "eng"), null);
  assert.equal(extractRecipient("I want to send 50 cedis", "eng"), null);
  assert.equal(toSpeech("GH₵1,084.50"), "one thousand and eighty four Ghana cedis, fifty pesewas");
});
