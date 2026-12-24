"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playbackLevel, speak, stopSpeaking, unlockAudio, type VoiceUsed } from "@/lib/client/audio";
import { browserRecognitionAvailable, recogniseInBrowser, record } from "@/lib/client/recorder";
import { getLanguage, type LanguageId } from "@/lib/languages";
import type { TransferDetail } from "@/lib/dialogue";
import type { Scenario, ScenarioId } from "@/lib/scenarios";

export type Status = "idle" | "listening" | "transcribing" | "thinking" | "customer" | "speaking";
export type Line = { id: string; role: "customer" | "agent"; text: string; english: string | null; topic?: string | null; detail?: TransferDetail | null };
type Source = "typed" | "voice" | "scenario";
type Reply = { conversationId: string; customer: Omit<Line, "role">; agent: Omit<Line, "role">; topic: string | null; outcome: string; detail: TransferDetail | null };

/** Long enough to read "Kasa is thinking…", short enough to feel quick. */
const THINKING_MS = 1100;

/** A breath between one sample turn and the next. */
const BETWEEN_TURNS_MS = 700;

/**
 * Sample calls keep this pace whether or not a voice works. Some browsers never report that speech ended,
 * and waiting for it left the call looking stuck. Kasa's voice carries on under the caller's next message.
 */
const readingTime = (text: string) => Math.min(3200, 900 + text.split(/\s+/).length * 90);
/** The longest a sample waits for the caller's voice once the words are on screen. */
const CALLER_VOICE_MS = 1800;
/** The longest Kasa's next reply waits for the voice before it to finish its sentence. */
const LAST_WORDS_MS = 2500;

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useCall(initialLanguage: LanguageId, speechReady: boolean) {
  const [languageId, setLanguageId] = useState(initialLanguage);
  const [status, setStatus] = useState<Status>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [partial, setPartial] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [voice, setVoice] = useState<VoiceUsed | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<string | null>(null);

  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(null);
  /** A sample call has played to its end, and the caller's side is now free to take over. */
  const [sampleEnded, setSampleEnded] = useState(false);

  const language = getLanguage(languageId);
  const conversationId = useRef<string | null>(null);
  /** Goes up whenever the current activity is interrupted; stale work checks it and stops. */
  const run = useRef(0);
  /** Lines already saved to the call but not on screen yet. An interruption shows them at once, so none go missing. */
  const unshown = useRef<Line[]>([]);
  /** Settles when the line being spoken ends. Null when nothing is being spoken. */
  const speaking = useRef<Promise<unknown> | null>(null);
  const mic = useRef<{ stop: () => void; cancel: () => void; level?: () => number } | null>(null);

  const interrupt = useCallback(() => {
    run.current += 1;
    mic.current?.cancel();
    mic.current = null;
    stopSpeaking();
    speaking.current = null;
    const rest = unshown.current;
    unshown.current = [];
    if (rest.length) setLines((l) => [...l, ...rest]);
    setPartial("");
    setPlayingId(null);
    setScenarioId(null);
    setSampleEnded(false);
    setStatus("idle");
    return run.current;
  }, []);

  useEffect(() => () => {
    run.current += 1;
    mic.current?.cancel();
    stopSpeaking();
  }, []);

  const reset = useCallback(() => {
    interrupt();
    conversationId.current = null;
    setLines([]);
    setNotice(null);
    setStartedAt(null);
    setOutcome(null);
    setVoice(null);
  }, [interrupt]);

  const changeLanguage = useCallback((id: LanguageId) => {
    reset();
    setLanguageId(id);
  }, [reset]);

  /** Speak a line. Returns false when something interrupted it. */
  const say = useCallback(async (line: Line, token: number) => {
    const speech = speak(line, language, () => token === run.current && setPlayingId(line.id));
    speaking.current = speech;
    const used = await speech;
    if (speaking.current === speech) speaking.current = null;
    if (token !== run.current || used === "stopped") return false;
    setPlayingId(null);
    if (line.role === "agent" || used !== "none") setVoice(used);
    return used;
  }, [language]);

  const turn = useCallback(async (text: string, source: Source, token: number) => {
    setNotice(null);
    setStartedAt((t) => t ?? Date.now());
    const pendingId = `pending-${token}-${text}`;
    if (source !== "scenario") setLines((l) => [...l, { id: pendingId, role: "customer", text, english: null }]);
    setStatus(source === "scenario" ? "customer" : "thinking");
    const thought = pause(THINKING_MS);

    const request = fetch("/api/converse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: conversationId.current, language: languageId, text, source }),
    }).then(async (r) => {
      const body = await r.json();
      if (!r.ok) throw new Error(body.error);
      return body as Reply;
    });

    let reply: Reply;
    try {
      reply = await request;
    } catch (error) {
      if (token !== run.current) return false;
      setLines((l) => l.filter((x) => x.id !== pendingId));
      setScenarioId(null);
      setNotice(error instanceof Error && error.message ? error.message : "Kasa could not be reached. Check your connection and try again.");
      setStatus("idle");
      return false;
    }
    if (token !== run.current) return false;
    conversationId.current = reply.conversationId;
    const customer: Line = { ...reply.customer, role: "customer", topic: reply.topic };
    const agent: Line = { ...reply.agent, role: "agent", detail: reply.detail };

    if (source === "scenario") {
      unshown.current = [customer, agent];
      const words = customer.text.split(" ");
      // Let Kasa finish the last reply rather than cut it off.
      const spoken = speaking.current ? Promise.resolve() : say(customer, token);
      for (let i = 1; i <= words.length; i++) {
        if (token !== run.current) return false;
        setPartial(words.slice(0, i).join(" "));
        await pause(Math.min(170, 1800 / words.length));
      }
      await Promise.race([spoken, pause(CALLER_VOICE_MS)]);
      if (token !== run.current) return false;
      setPartial("");
      unshown.current = [agent];
      setLines((l) => [...l, customer]);
      setStatus("thinking");
      await pause(THINKING_MS);
      if (speaking.current) await Promise.race([speaking.current, pause(LAST_WORDS_MS)]);
    } else {
      unshown.current = [agent];
      setLines((l) => l.map((x) => (x.id === pendingId ? customer : x)));
      await thought;
    }
    if (token !== run.current) return false;

    unshown.current = [];
    setLines((l) => [...l, agent]);
    setOutcome(reply.outcome);
    setStatus("speaking");
    const spoken = say(agent, token);
    if (source === "scenario") {
      // Straight on to the next line, so the status does not flicker to "Ready" in between.
      await pause(readingTime(agent.text));
      return token === run.current;
    }
    if ((await spoken) === false) return false;
    setStatus("idle");
    return true;
  }, [languageId, say]);

  const send = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    unlockAudio();
    void turn(clean, "typed", interrupt());
  }, [interrupt, turn]);

  const playScenario = useCallback(async (scenario: Scenario) => {
    unlockAudio();
    reset();
    const token = run.current;
    setScenarioId(scenario.id);
    for (const [i, line] of scenario.lines[languageId].entries()) {
      if (i > 0) await pause(BETWEEN_TURNS_MS);
      if (token !== run.current || !(await turn(line, "scenario", token))) return;
    }
    setScenarioId(null);
    setStatus("idle");
    setSampleEnded(true);
  }, [languageId, reset, turn]);

  const replay = useCallback(async (line: Line) => {
    unlockAudio();
    const token = interrupt();
    setStatus(line.role === "agent" ? "speaking" : "customer");
    if ((await say(line, token)) !== false) setStatus("idle");
  }, [interrupt, say]);

  const listen = useCallback(async () => {
    unlockAudio();
    const token = interrupt();
    setNotice(null);
    const inBrowser = !speechReady && browserRecognitionAvailable();
    if (!speechReady && !inBrowser) {
      setNotice("This browser cannot recognise speech. Try Chrome, type your question, or play a sample call.");
      return;
    }
    try {
      let text: string;
      setStatus("listening");
      if (inBrowser) {
        const session = recogniseInBrowser(language.browserTag ?? "en-GH", (t) => token === run.current && setPartial(t));
        mic.current = session;
        text = await session.result;
      } else {
        const session = await record();
        if (token !== run.current) return session.cancel();
        mic.current = session;
        const audio = await session.result;
        if (token !== run.current) return;
        if (audio) {
          setStatus("transcribing");
          const response = await fetch(`/api/transcribe?language=${languageId}`, { method: "POST", headers: { "Content-Type": "audio/wav" }, body: audio });
          const body = await response.json();
          if (token !== run.current) return;
          if (!response.ok) {
            setNotice(body.error);
            setStatus("idle");
            return;
          }
          text = body.text;
        } else text = "";
      }
      if (token !== run.current) return;
      mic.current = null;
      setPartial("");
      if (!text) {
        setNotice("We did not hear anything. Tap the microphone and speak close to it.");
        setStatus("idle");
        return;
      }
      await turn(text, "voice", token);
    } catch (error) {
      if (token !== run.current) return;
      mic.current = null;
      setStatus("idle");
      const blocked = error instanceof Error && /not-allowed|NotAllowed|denied/i.test(`${error.name} ${error.message}`);
      setNotice(blocked ? "The microphone is blocked here. Allow it in your browser's settings, or type your question instead." : "The microphone could not start. Type your question instead.");
    }
  }, [interrupt, language, languageId, speechReady, turn]);

  const finishListening = useCallback(() => mic.current?.stop(), []);

  const level = useCallback(() => mic.current?.level?.() ?? playbackLevel(), []);

  return { language, status, lines, partial, notice, voice, playingId, scenarioId, sampleEnded, startedAt, outcome, changeLanguage, send, playScenario, replay, listen, finishListening, interrupt, reset, level };
}
