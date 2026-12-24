import { levelOf, unlockAudio } from "./audio";

const RATE = 16_000;
const MAX_MS = 15_000;
const SILENCE_MS = 1_500;
const SPEECH_LEVEL = 0.09;

function encodeWav(pcm: Float32Array) {
  const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const ascii = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  ascii(0, "RIFF");
  view.setUint32(4, 36 + pcm.length * 2, true);
  ascii(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, "data");
  view.setUint32(40, pcm.length * 2, true);
  pcm.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true));
  return new Blob([view], { type: "audio/wav" });
}

/** 16 kHz mono WAV is what the recogniser is tuned for. */
async function toWav(recording: Blob) {
  const decoded = await unlockAudio().decodeAudioData(await recording.arrayBuffer());
  const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * RATE)), RATE);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  return encodeWav((await offline.startRendering()).getChannelData(0));
}

export type Recording = { level: () => number; stop: () => void; cancel: () => void; result: Promise<Blob | null> };

/** Records until the caller pauses, taps stop, or 15 seconds pass. */
export async function record(): Promise<Recording> {
  const context = unlockAudio();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const input = context.createMediaStreamSource(stream);
  const meter = context.createAnalyser();
  meter.fftSize = 512;
  input.connect(meter);

  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);

  const startedAt = performance.now();
  let lastSpeech = 0;
  let cancelled = false;
  const stop = () => {
    if (recorder.state !== "inactive") recorder.stop();
  };
  const timer = setInterval(() => {
    const now = performance.now();
    if (levelOf(meter) > SPEECH_LEVEL) lastSpeech = now;
    if ((lastSpeech && now - lastSpeech > SILENCE_MS) || now - startedAt > MAX_MS) stop();
  }, 100);

  const result = new Promise<Blob | null>((resolve) => {
    recorder.onstop = () => {
      clearInterval(timer);
      input.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      if (cancelled || !lastSpeech) return resolve(null);
      toWav(new Blob(chunks, { type: recorder.mimeType })).then(resolve, () => resolve(null));
    };
  });
  recorder.start();
  return { level: () => levelOf(meter), stop, cancel: () => { cancelled = true; stop(); }, result };
}

type ResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> };
type Recogniser = {
  lang: string; interimResults: boolean;
  onresult: (e: ResultEvent) => void; onend: () => void; onerror: (e: { error: string }) => void;
  start(): void; stop(): void; abort(): void;
};

function recogniserClass() {
  const w = window as unknown as Record<string, (new () => Recogniser) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const browserRecognitionAvailable = () => typeof window !== "undefined" && Boolean(recogniserClass());

/** The browser's own recogniser, for English and Pidgin when no speech key is set. */
export function recogniseInBrowser(lang: string, onInterim: (text: string) => void) {
  const recogniser = new (recogniserClass()!)();
  recogniser.lang = lang;
  recogniser.interimResults = true;
  let text = "";
  const result = new Promise<string>((resolve, reject) => {
    recogniser.onresult = (e) => {
      text = Array.from(e.results, (r) => r[0].transcript).join(" ").trim();
      onInterim(text);
    };
    recogniser.onend = () => resolve(text);
    recogniser.onerror = (e) => (e.error === "no-speech" || e.error === "aborted" ? resolve("") : reject(new Error(e.error)));
  });
  recogniser.start();
  return { stop: () => recogniser.stop(), cancel: () => recogniser.abort(), result };
}
