import { contactNumber, matchContact } from "./contacts";
import type { LanguageId } from "./languages";
import { formatCedis } from "./money";
import { bareName, detectAnswer, detectIntent, extractAmount, extractPhone, extractRecipient, redactPin } from "./nlu";
import { say, type PhraseKey, type PhraseVars } from "./phrases";

export type Topic = "balance" | "send" | "pin" | "status" | "agent";
export type Outcome = "open" | "resolved" | "handoff";

type Transfer = { amount: number; name: string; ref: string };
export type DialogueState = {
  balance: number;
  last: Transfer;
  misses: number;
  pending: null | { kind: "send"; amount: number | null; name: string | null } | { kind: "pin" };
};

/** A simulated wallet. A pilot swaps this for the bank or MoMo provider's API. */
export function initialState(): DialogueState {
  return { balance: 1284.5, last: { amount: 150, name: "Kofi Asante", ref: "KS-4821-0937" }, misses: 0, pending: null };
}

/** Facts behind a money reply, shown on screen as a card under the words. */
export type TransferDetail = { kind: "confirm" | "receipt"; amount: string; name: string; number: string | null; balance: string; ref: string | null };

export type Turn = {
  /** What the customer said, with any PIN removed */
  customer: string;
  reply: { text: string; english: string | null };
  state: DialogueState;
  topic: Topic | null;
  outcome: Outcome;
  detail: TransferDetail | null;
};

export function respond(raw: string, language: LanguageId, previous: DialogueState, newRef: () => string): Turn {
  const { text, redacted } = redactPin(raw, previous.pending?.kind === "pin");
  let state: DialogueState = { ...previous };

  const turn = (key: PhraseKey, vars: PhraseVars, topic: Topic | null, outcome: Outcome, detail: TransferDetail | null = null): Turn => ({
    customer: text,
    reply: say(key, language, vars),
    state,
    topic,
    outcome,
    detail,
  });

  if (redacted) return turn("pinWarning", {}, "pin", "open");

  const intent = detectIntent(text, language);
  const answer = detectAnswer(text, language);
  const pending = previous.pending;

  const balanceAfter = (amount: number) => Math.round((state.balance - amount) * 100) / 100;

  const transfer = (amount: number | null, heard: string | null): Turn => {
    const name = heard && matchContact(heard);
    state = { ...state, misses: 0, pending: { kind: "send", amount, name } };
    if (!name) return turn("askRecipient", {}, "send", "open");
    if (!amount) return turn("askAmount", { name }, "send", "open");
    if (amount > state.balance) {
      state = { ...state, pending: null };
      return turn("insufficient", { amount: formatCedis(amount), balance: formatCedis(state.balance) }, "send", "resolved");
    }
    const detail = { kind: "confirm" as const, amount: formatCedis(amount), name, number: contactNumber(name), balance: formatCedis(balanceAfter(amount)), ref: null };
    return turn("confirmSend", { amount: detail.amount, name }, "send", "open", detail);
  };

  if (pending?.kind === "pin" && answer && intent !== "agent") {
    state = { ...state, pending: null, misses: 0 };
    return answer === "yes" ? turn("pinSent", {}, "pin", "resolved") : turn("thanks", {}, "pin", "resolved");
  }

  if (pending?.kind === "send" && intent !== "agent") {
    const { amount, name } = pending;
    const newAmount = extractAmount(text, language);
    const newName = extractRecipient(text, language);
    if (answer === "no" && !newAmount && !newName) {
      state = { ...state, pending: null, misses: 0 };
      return turn("cancelled", {}, "send", "resolved");
    }
    // A correction ("no, 50 cedis") always goes back through confirmation.
    if (newAmount || newName) return transfer(newAmount ?? amount, newName ?? name);
    if (amount && name && answer === "yes") {
      const ref = newRef();
      const balance = balanceAfter(amount);
      state = { balance, last: { amount, name, ref }, misses: 0, pending: null };
      const detail = { kind: "receipt" as const, amount: formatCedis(amount), name, number: contactNumber(name), balance: formatCedis(balance), ref };
      return turn("sent", { amount: detail.amount, name, balance: detail.balance }, "send", "resolved", detail);
    }
    if (!name && (!intent || intent === "send")) {
      const guess = extractPhone(text) ?? bareName(text);
      if (guess) return transfer(amount, guess);
    }
    if (!intent || intent === "send" || answer === "yes") return transfer(amount, name);
  }

  // A different request drops whatever was waiting for an answer.
  state = { ...state, pending: null, misses: 0 };
  switch (intent) {
    case "balance":
      return turn("balance", { balance: formatCedis(state.balance) }, "balance", "resolved");
    case "send":
      return transfer(extractAmount(text, language), extractRecipient(text, language));
    case "pin":
      state = { ...state, pending: { kind: "pin" } };
      return turn("pinHelp", {}, "pin", "open");
    case "status": {
      const { amount, name, ref } = state.last;
      return turn("status", { amount: formatCedis(amount), name, ref }, "status", "resolved");
    }
    case "agent":
      return turn("agent", {}, "agent", "handoff");
    case "thanks":
      return turn("thanks", {}, null, "resolved");
    case "greeting":
      return turn("greeting", {}, null, "open");
  }

  const misses = previous.misses + 1;
  if (misses >= 3) return turn("agent", {}, "agent", "handoff");
  state = { ...state, misses };
  return turn("fallback", {}, null, "open");
}
