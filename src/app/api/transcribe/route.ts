import { isLanguageId } from "@/lib/languages";
import { allow, tooMany } from "@/lib/rate-limit";
import { speechConfigured, transcribe } from "@/lib/speech";

const MAX_BYTES = 2_000_000;

export async function POST(request: Request) {
  if (!allow(request, "transcribe", 20)) return tooMany();
  const language = new URL(request.url).searchParams.get("language");
  if (!isLanguageId(language)) return Response.json({ error: "Unknown language." }, { status: 400 });
  if (!speechConfigured()) return Response.json({ error: "Speech recognition is not switched on for this server." }, { status: 503 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return Response.json({ error: "That recording is too long." }, { status: 413 });

  const audio = await request.arrayBuffer();
  if (audio.byteLength < 1000) return Response.json({ error: "We did not hear anything. Try again." }, { status: 400 });
  if (audio.byteLength > MAX_BYTES) return Response.json({ error: "That recording is too long." }, { status: 413 });
  try {
    return Response.json({ text: await transcribe(audio, "audio/wav", language) });
  } catch (error) {
    console.error("transcribe failed", error);
    return Response.json({ error: "The speech service did not answer. Try again, or type your question." }, { status: 502 });
  }
}
