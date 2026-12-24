"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { speak, stopSpeaking, unlockAudio } from "@/lib/client/audio";
import type { Language } from "@/lib/languages";

export function PlayLine({ id, text, language }: { id: string; text: string; language: Language }) {
  const [label, setLabel] = useState("Play");
  useEffect(() => stopSpeaking, []);
  return (
    <button
      type="button"
      className="flex h-9 items-center gap-1.5 rounded px-2 font-semibold text-forest hover:bg-muted"
      onClick={async () => {
        unlockAudio();
        const used = await speak({ id, text }, language, () => setLabel("Playing"));
        setLabel(used === "none" ? "Voice not available" : "Play");
      }}
    >
      <Volume2 aria-hidden className="size-4" />{label}
    </button>
  );
}
