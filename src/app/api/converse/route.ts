import { randomInt } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { initialState, respond, type DialogueState } from "@/lib/dialogue";
import { LANGUAGE_IDS } from "@/lib/languages";
import { allow, tooMany } from "@/lib/rate-limit";
import { englishForSample } from "@/lib/scenarios";

const Body = z.object({
  conversationId: z.string().max(40).nullish(),
  language: z.enum(LANGUAGE_IDS),
  text: z.string().trim().min(1).max(500),
  source: z.enum(["typed", "voice", "scenario"]),
});

const newRef = () => `KS-${randomInt(1000, 10000)}-${randomInt(1000, 10000)}`;

export async function POST(request: Request) {
  if (!allow(request, "converse", 60)) return tooMany();
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Say or type something first." }, { status: 400 });
  const { conversationId, language, text, source } = parsed.data;

  const existing = conversationId
    ? await db.conversation.findFirst({ where: { id: conversationId, language, isSample: false } })
    : null;
  const state = existing ? (JSON.parse(existing.state) as DialogueState) : initialState();
  const turn = respond(text, language, state, newRef);

  const now = Date.now();
  const messages = {
    create: [
      { role: "customer", text: turn.customer, english: source === "scenario" ? englishForSample(language, text) : null, source, createdAt: new Date(now) },
      { role: "agent", text: turn.reply.text, english: turn.reply.english, source: "agent", createdAt: new Date(now + 1) },
    ],
  };
  const fields = { state: JSON.stringify(turn.state), outcome: turn.outcome, messages };
  const include = { messages: { orderBy: { createdAt: "desc" as const }, take: 2 } };
  const saved = existing
    ? await db.conversation.update({ where: { id: existing.id }, data: { ...fields, topic: existing.topic ?? turn.topic }, include })
    : await db.conversation.create({ data: { ...fields, language, topic: turn.topic }, include });

  const pick = (role: string) => {
    const { id, text, english } = saved.messages.find((m) => m.role === role)!;
    return { id, text, english };
  };
  return Response.json({ conversationId: saved.id, customer: pick("customer"), agent: pick("agent"), topic: turn.topic, outcome: turn.outcome });
}
