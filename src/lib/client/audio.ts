import type { Language } from "../languages";
import { toSpeech } from "../money";

/**
 * natural: recorded or Khaya voice. device: the browser's own voice. english: the browser's
 * voice reading the English meaning. none: nothing could speak it.
 */
export type VoiceUsed = "natural" | "device" | "english" | "none";
/** stopped: something else started, or the line was cancelled, before it finished. */
export type SpeakResult = VoiceUsed | "stopped";

let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let stopCurrent: (() => void) | null = null;
/** Goes up on every stop, so a line that is still loading knows not to start. */
let generation = 0;
let deviceSpeaking = false;
let devicePrimed = false;

/** Call from a click or tap, so browsers allow sound later on. Never throws: a call must run without sound too. */
export function unlockAudio() {
  try {
    openAudio();
  } catch (error) {
    console.warn("Sound is not available", error);
  }
}

/** Like unlockAudio, but throws when the browser has no sound. */
export function openAudio() {
  context ??= new AudioContext();
  if (!analyser) {
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume();
  if (!devicePrimed && "speechSynthesis" in window) {
    // iOS only lets a page talk later if it first spoke during a tap.
    devicePrimed = true;
    const silent = new SpeechSynthesisUtterance(" ");
    silent.volume = 0;
    speechSynthesis.speak(silent);
  }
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
  generation += 1;
  halt();
}

function halt() {
  stopCurrent?.();
  stopCurrent = null;
}

async function playNatural(messageId: string, stale: () => boolean, onStart?: () => void) {
  const response = await fetch(`/api/speak/${messageId}`).catch(() => null);
  if (!response || response.status !== 200) return false;
  const ctx = openAudio();
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer()).catch(() => null);
  if (!buffer || stale()) return false;
  await new Promise<void>((resolve) => {
    halt();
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

type Speaker = "agent" | "customer";

/** The best installed voices sound far more natural than the first in the list. */
const quality = (v: SpeechSynthesisVoice) =>
  (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 2 : 0) + (/google|online/i.test(v.name) ? 1 : 0) - (/espeak|compact|eloquence/i.test(v.name) ? 2 : 0);

/** West African English first, then other accents. The sample caller gets a second voice when there is one. */
function deviceVoice(speaker: Speaker) {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const accents = ["en-GH", "en-NG", "en-KE", "en-ZA", "en-GB", "en"];
  const rank = (v: SpeechSynthesisVoice) => accents.findIndex((a) => v.lang.replace("_", "-").startsWith(a));
  const english = voices.filter((v) => rank(v) >= 0).sort((a, b) => rank(a) - rank(b) || quality(b) - quality(a));
  return (speaker === "customer" && english.slice(1).find((v) => quality(v) >= 0)) || english[0] || null;
}

async function playDevice(text: string, speaker: Speaker, stale: () => boolean, onStart?: () => void) {
  if (!("speechSynthesis" in window)) return false;
  if (!speechSynthesis.getVoices().length) {
    await new Promise<void>((r) => {
      speechSynthesis.addEventListener("voiceschanged", () => r(), { once: true });
      setTimeout(r, 400);
    });
  }
  const voice = deviceVoice(speaker);
  if (!voice || stale()) return false;
  halt();
  return new Promise<boolean>((resolve) => {
    const speech = new SpeechSynthesisUtterance(toSpeech(text));
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.95;
    speech.pitch = speaker === "customer" ? 0.85 : 1;
    let started = false;
    // Some browsers list voices that never start or never report the end.
    const giveUp = () => {
      speechSynthesis.cancel();
      finish(started);
    };
    let guard = setTimeout(giveUp, 3000);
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
      clearTimeout(guard);
      guard = setTimeout(giveUp, 1500 + speech.text.length * 130);
      onStart?.();
    };
    speech.onend = () => finish(true);
    speech.onerror = () => finish(started);
    stopCurrent = stop;
    speechSynthesis.speak(speech);
  });
}

export type Spoken = { id: string; text: string; english?: string | null; role?: Speaker };

/** Speaks a line, stopping any other, and resolves when it has finished. */
export async function speak(line: Spoken, language: Language, onStart?: (voice: VoiceUsed) => void): Promise<SpeakResult> {
  stopSpeaking();
  const mine = generation;
  const stale = () => mine !== generation;
  const used = await speakWithBestVoice(line, language, stale, onStart).catch((): VoiceUsed => "none");
  return stale() ? "stopped" : used;
}

async function speakWithBestVoice(line: Spoken, language: Language, stale: () => boolean, onStart?: (voice: VoiceUsed) => void): Promise<VoiceUsed> {
  if (await playNatural(line.id, stale, () => onStart?.("natural"))) return "natural";
  if (stale()) return "none";
  const speaker = line.role ?? "agent";
  if (language.browserTag) return (await playDevice(line.text, speaker, stale, () => onStart?.("device"))) ? "device" : "none";
  // An English voice reading Twi, Ga or Ewe is unintelligible, so it reads the meaning of Kasa's reply instead.
  if (speaker === "agent" && line.english && (await playDevice(line.english, speaker, stale, () => onStart?.("english")))) return "english";
  return "none";
}
