"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Square, Volume2, VolumeX } from "lucide-react";
import { speak, stopSpeaking, unlockAudio } from "@/lib/client/audio";
import type { Language } from "@/lib/languages";

type State = "ready" | "loading" | "playing" | "english" | "unavailable";

const LABELS: Record<State, string> = {
  ready: "Play audio",
  loading: "Loading",
  playing: "Stop",
  english: "Stop (read in English)",
  unavailable: "No voice on this device",
};
const ICONS = { ready: Volume2, loading: LoaderCircle, playing: Square, english: Square, unavailable: VolumeX };

export function PlayLine({ id, text, english, language }: { id: string; text: string; english: string | null; language: Language }) {
  const [state, setState] = useState<State>("ready");
  useEffect(() => stopSpeaking, []);
  const Icon = ICONS[state];
  const active = state === "loading" || state === "playing" || state === "english";

  const toggle = async () => {
    // Stopping ends the speak() below, which sets the button back.
    if (active) return stopSpeaking();
    unlockAudio();
    setState("loading");
    const used = await speak({ id, text, english, role: "agent" }, language, (voice) => setState(voice === "english" ? "english" : "playing"));
    setState(used === "none" ? "unavailable" : "ready");
  };

  return (
    <button type="button" onClick={() => void toggle()} className="mt-1 -ml-2 flex h-10 items-center gap-1.5 rounded px-2 text-sm font-semibold text-forest hover:bg-muted">
      <Icon aria-hidden className={state === "loading" ? "size-4 animate-spin" : active ? "size-3.5 fill-current" : "size-4"} />
      <span aria-live="polite">{LABELS[state]}</span>
    </button>
  );
}
