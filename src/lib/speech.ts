import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LanguageId } from "./languages";
import { toSpeech } from "./money";

/**
 * Khaya AI speech (GhanaNLP). Language ids in this app are the ISO 639-3 codes
 * the API expects. Docs: https://khaya-sdk.readthedocs.io
 */
const BASE_URL = process.env.KHAYA_BASE_URL ?? "https://api.khaya.ai";
const apiKey = () => process.env.KHAYA_API_KEY?.trim() || null;

export const speechConfigured = () => apiKey() !== null;

export type Speaker = "agent" | "customer";
const VOICES: Record<Speaker, string> = { agent: "female", customer: "male_low" };

/** Names and terms the recogniser should expect. */
const KEY_TERMS = ["MoMo", "PIN", "cedis", "Ama Mensah", "Kofi"];

export class SpeechError extends Error {}

async function khaya(url: string, init: RequestInit) {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${apiKey()}` },
    signal: AbortSignal.timeout(30_000),
  }).catch((e: Error) => {
    throw new SpeechError(`Speech service unreachable: ${e.message}`);
  });
  if (!response.ok) {
    throw new SpeechError(`Speech service returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return response;
}

export async function transcribe(audio: ArrayBuffer, contentType: string, language: LanguageId) {
  const params = new URLSearchParams({ language });
  for (const term of KEY_TERMS) params.append("terms", term);
  const response = await khaya(`/asr/v1/transcribe?${params}`, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body: audio,
  });
  const body: unknown = await response.json();
  const text = typeof body === "string" ? body : (body as { text?: string }).text;
  return (text ?? "").trim();
}

export type Audio = { data: Buffer<ArrayBuffer>; type: string };
const EXTENSIONS: Record<string, string> = { mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg" };
/** Shipped or pre-rendered clips, then clips cached while running. */
const CACHE_DIRS = [path.join(/*turbopackIgnore: true*/ process.cwd(), "audio"), path.join(/*turbopackIgnore: true*/ process.cwd(), ".cache", "speech")];

export const clipId = (text: string, language: LanguageId, speaker: Speaker) =>
  createHash("sha256").update(`${language}|${speaker}|${toSpeech(text)}`).digest("hex").slice(0, 32);

async function readClip(id: string): Promise<Audio | null> {
  for (const dir of CACHE_DIRS) {
    for (const [ext, type] of Object.entries(EXTENSIONS)) {
      try {
        return { data: await readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dir, `${id}.${ext}`)), type };
      } catch {
        // Not cached in this form; try the next one.
      }
    }
  }
  return null;
}

/** Natural speech for a line, or null when there is no clip and no key. */
export async function synthesize(text: string, language: LanguageId, speaker: Speaker): Promise<Audio | null> {
  const id = clipId(text, language, speaker);
  const cached = await readClip(id);
  if (cached) return cached;
  if (!speechConfigured()) return null;

  const response = await khaya("/tts/v1/synthesize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: toSpeech(text), language, speaker_id: VOICES[speaker], format: "mp3" }),
  });
  const data = Buffer.from(await response.arrayBuffer());
  const ext = data.subarray(0, 4).toString() === "RIFF" ? "wav" : data.subarray(0, 4).toString() === "OggS" ? "ogg" : "mp3";
  const dir = CACHE_DIRS[1];
  await mkdir(/*turbopackIgnore: true*/ dir, { recursive: true });
  const temp = path.join(/*turbopackIgnore: true*/ dir, `${id}.${crypto.randomUUID()}.tmp`);
  await writeFile(/*turbopackIgnore: true*/ temp, data);
  await rename(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dir, `${id}.${ext}`));
  return { data, type: EXTENSIONS[ext] };
}
