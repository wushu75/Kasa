import { db } from "@/lib/db";
import { isLanguageId } from "@/lib/languages";
import { greetingFor } from "@/lib/phrases";
import { allow, tooMany } from "@/lib/rate-limit";
import { synthesize, type Speaker } from "@/lib/speech";

/**
 * Speaks a stored message (or "greeting-<language>"). It takes an id rather
 * than free text so the endpoint cannot be used as an open text-to-speech proxy.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/speak/[messageId]">) {
  if (!allow(request, "speak", 90)) return tooMany();
  const { messageId } = await params;

  let line: { text: string; language: string; speaker: Speaker } | null = null;
  if (messageId.startsWith("greeting-")) {
    const language = messageId.slice("greeting-".length);
    if (isLanguageId(language)) line = { text: greetingFor(language).text, language, speaker: "agent" };
  } else {
    const message = await db.message.findUnique({ where: { id: messageId }, include: { conversation: { select: { language: true } } } });
    if (message) line = { text: message.text, language: message.conversation.language, speaker: message.role === "agent" ? "agent" : "customer" };
  }
  if (!line || !isLanguageId(line.language)) return new Response(null, { status: 404 });

  try {
    const audio = await synthesize(line.text, line.language, line.speaker);
    // 204 tells the client to fall back to a device voice, or to say there is none.
    if (!audio) return new Response(null, { status: 204 });
    return new Response(audio.data, { headers: { "Content-Type": audio.type, "Cache-Control": "private, max-age=86400" } });
  } catch (error) {
    console.error("speak failed", error);
    return new Response(null, { status: 502 });
  }
}
