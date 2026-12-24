import type { Language } from "../languages";
import { toSpeech } from "../money";

/** natural: recorded or Khaya voice. device: the browser's own voice. none: nothing could speak it. */
export type VoiceUsed = "natural" | "device" | "none";

let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let stopCurrent: (() => void) | null = null;
let deviceSpeaking = false;

/** Call from a click or tap, so browsers allow sound later on. */
export function unlockAudio() {
  context ??= new AudioContext();
  if (!analyser) {
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

const samples = new Uint8Array(512);

export function levelOf(node: AnalyserNode) {
  node.getByteTimeDomainData(samples);
  let sum = 0;
  for (const s of samples) sum += ((s - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(sum / samples.length) * 4);
}

/** Loudness of whatever Kasa is saying, 0 to 1. */
export function playbackLevel() {
  if (deviceSpeaking) {
    // Browsers do not expose device speech audio, so show a gentle pulse.
    const t = performance.now() / 1000;
    return 0.35 + 0.25 * Math.sin(t * 9) * Math.sin(t * 2.3);
  }
  return analyser && stopCurrent ? levelOf(analyser) : 0;
}

export function stopSpeaking() {
  stopCurrent?.();
  stopCurrent = null;
}

async function playNatural(messageId: string, onStart?: () => void) {
  const response = await fetch(`/api/speak/${messageId}`).catch(() => null);
  if (!response || response.status !== 200) return false;
  const ctx = unlockAudio();
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer()).catch(() => null);
  if (!buffer) return false;
  await new Promise<void>((resolve) => {
    stopSpeaking();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser!);
    // If the browser keeps audio suspended, "ended" never fires.
    const guard = setTimeout(done, buffer.duration * 1000 + 1500);
    function done() {
      clearTimeout(guard);
      if (stopCurrent === stop) stopCurrent = null;
      resolve();
    }
    function stop() {
      source.onended = null;
      source.stop();
      done();
    }
    source.onended = done;
    stopCurrent = stop;
    onStart?.();
    source.start();
  });
  return true;
}

function deviceVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const prefer = ["en-GH", "en-NG", "en-ZA", "en-KE", "en-GB", "en"];
  for (const tag of prefer) {
    const match = voices.find((v) => v.lang.replace("_", "-").startsWith(tag));
    if (match) return match;
  }
  return null;
}

async function playDevice(text: string, onStart?: () => void) {
  if (!("speechSynthesis" in window)) return false;
  if (!speechSynthesis.getVoices().length) {
    await new Promise<void>((r) => {
      speechSynthesis.addEventListener("voiceschanged", () => r(), { once: true });
      setTimeout(r, 400);
    });
  }
  const voice = deviceVoice();
  if (!voice) return false;
  stopSpeaking();
  return new Promise<boolean>((resolve) => {
    const speech = new SpeechSynthesisUtterance(toSpeech(text));
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.95;
    let started = false;
    const guard = setTimeout(() => finish(started), 1500 + text.length * 130);
    const finish = (ok: boolean) => {
      clearTimeout(guard);
      deviceSpeaking = false;
      if (stopCurrent === stop) stopCurrent = null;
      resolve(ok);
    };
    const stop = () => {
      speechSynthesis.cancel();
      finish(true);
    };
    speech.onstart = () => {
      started = true;
      deviceSpeaking = true;
      onStart?.();
    };
    speech.onend = () => finish(true);
    speech.onerror = () => finish(started);
    stopCurrent = stop;
    speechSynthesis.speak(speech);
  });
}

/** Speaks a line and resolves when it has finished. */
export async function speak(line: { id: string; text: string }, language: Language, onStart?: () => void): Promise<VoiceUsed> {
  if (await playNatural(line.id, onStart)) return "natural";
  // An English voice reading Twi, Ga or Ewe is unintelligible, so only English and Pidgin fall back.
  if (language.browserTag && (await playDevice(line.text, onStart))) return "device";
  return "none";
}
