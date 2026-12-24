import { initialState, respond, type DialogueState } from "@/lib/dialogue";
import { isLanguageId, type LanguageId } from "@/lib/languages";
import { sampleCalls } from "@/lib/samples";
import { englishForSample } from "@/lib/scenarios";

/** Replaces the server and database: calls live in this browser's storage. */
export type Message = { id: string; role: string; text: string; english: string | null; source: string; createdAt: number };
export type Call = { id: string; language: LanguageId; topic: string | null; outcome: string; isSample: boolean; state: string; createdAt: number; messages: Message[] };

const KEY = "kasa-calls-v1";
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Storage can hold calls from an older version. One bad entry must not take the dashboard down. */
const isCall = (c: Partial<Call> | null): c is Call =>
  Boolean(c && typeof c.id === "string" && typeof c.state === "string" && isLanguageId(c.language) && Number.isFinite(c.createdAt) && Array.isArray(c.messages) && c.messages.length && c.messages.every((m) => m && typeof m.text === "string" && Number.isFinite(m.createdAt)));

function load(): Call[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isCall) : [];
  } catch {
    return [];
  }
}

let live = load();
const samples: Call[] = sampleCalls().map((call, i) => ({
  ...call,
  id: `sample-${i}`,
  isSample: true,
  createdAt: call.createdAt.getTime(),
  messages: call.messages.map((m, n) => ({ ...m, id: `sample-${i}-${n}`, createdAt: m.createdAt.getTime() })),
}));

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(live.slice(-200)));
  } catch {
    // Storage is off or full: calls last until the page closes.
  }
}

export const allCalls = () => [...live, ...samples].sort((a, b) => b.createdAt - a.createdAt);
export const findCall = (id: string) => allCalls().find((c) => c.id === id);
export function clearLive() {
  live = [];
  save();
}

const digits = () => String(1000 + Math.floor(Math.random() * 9000));

function converse(input: { conversationId: string | null; language: LanguageId; text: string; source: string }) {
  const existing = live.find((c) => c.id === input.conversationId && c.language === input.language);
  const state = existing ? (JSON.parse(existing.state) as DialogueState) : initialState();
  const turn = respond(input.text, input.language, state, () => `KS-${digits()}-${digits()}`);
  const now = Date.now();
  const customer: Message = { id: newId(), role: "customer", text: turn.customer, english: englishForSample(input.language, input.text), source: input.source, createdAt: now };
  const agent: Message = { id: newId(), role: "agent", ...turn.reply, source: "agent", createdAt: now + 1 };
  const call: Call = existing ?? { id: newId(), language: input.language, topic: null, outcome: "open", isSample: false, state: "", createdAt: now, messages: [] };
  call.topic ??= turn.topic;
  call.outcome = turn.outcome;
  call.state = JSON.stringify(turn.state);
  call.messages.push(customer, agent);
  if (!existing) live.push(call);
  save();
  return { conversationId: call.id, customer, agent, topic: turn.topic, outcome: turn.outcome, detail: turn.detail };
}

declare const __PILOT_FORM_KEY__: string;

/** The one-file version has no server, so Web3Forms emails its pilot requests. The key is set in build.mjs. */
async function pilot(send: typeof fetch, body: string) {
  const { name, organisation, email, phone, message } = JSON.parse(body) as Record<string, string>;
  const response = await send("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: __PILOT_FORM_KEY__,
      subject: `Kasa pilot request: ${organisation}`,
      name, email, organisation, phone,
      "calls to automate first": message || "Not given",
    }),
  });
  const result = await response.json().catch(() => null);
  if (response.ok && result?.success) return Response.json({ ok: true }, { status: 201 });
  return Response.json({ error: "Your request was not sent. Please try again in a minute." }, { status: 502 });
}

/** Answers the app's own /api calls in the page. Only a pilot request can leave the device. */
export function installLocalApi() {
  const original = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const path = String(input);
    if (path === "/api/converse") return Response.json(converse(JSON.parse(String(init?.body))));
    if (path.startsWith("/api/speak/")) return new Response(null, { status: 204 });
    if (path === "/api/pilot") return pilot(original, String(init?.body));
    if (path.startsWith("/api/")) return Response.json({ error: "This needs the full version of Kasa." }, { status: 503 });
    return original(input, init);
  };
}
