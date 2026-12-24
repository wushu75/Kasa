"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { VoiceWeave } from "@/components/voice-weave";
import { playbackLevel, speak, stopSpeaking, unlockAudio } from "@/lib/client/audio";
import { LANGUAGES } from "@/lib/languages";
import { greetingFor } from "@/lib/phrases";
import { cn } from "@/lib/utils";

/** Hero picture: Kasa's greeting in each language, woven as it is spoken. */
export function GreetingPlayer() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [silent, setSilent] = useState(false);
  const run = useRef(0);
  const language = LANGUAGES[index];
  const greeting = greetingFor(language.id);

  useEffect(() => () => {
    run.current += 1;
    stopSpeaking();
  }, []);

  const play = async (i: number) => {
    unlockAudio();
    stopSpeaking();
    const token = ++run.current;
    setIndex(i);
    setSilent(false);
    setPlaying(false);
    const l = LANGUAGES[i];
    const used = await speak({ id: `greeting-${l.id}`, text: greetingFor(l.id).text }, l, () => token === run.current && setPlaying(true));
    if (token !== run.current) return;
    setPlaying(false);
    setSilent(used === "none");
  };

  return (
    <div className="min-w-0">
      <VoiceWeave level={playbackLevel} rows={13} cell={16} idle={0.5} />
      <div className="mt-6 flex min-h-32 items-start gap-4">
        <button type="button" onClick={() => void play(index)} aria-label={`Hear Kasa in ${language.name}`} className="grid size-14 shrink-0 place-items-center rounded-full bg-gold text-night hover:bg-[#ffc84d]">
          <Volume2 aria-hidden className={cn("size-6", playing && "animate-pulse")} />
        </button>
        <div className="min-w-0">
          <p lang={language.htmlLang} className="text-lg leading-snug font-semibold sm:text-xl">{greeting.text}</p>
          <p className="mt-1 text-sm text-mist" role="status">
            {silent ? <>The {language.name} voice is not switched on here. <Link href={`/demo?language=${language.id}`} className="underline">Try the text demo</Link></> : greeting.english ?? "Ghanaian English"}
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Hear a greeting">
        {LANGUAGES.map((l, i) => (
          <button key={l.id} type="button" aria-pressed={i === index} onClick={() => void play(i)} className="h-11 rounded-md border border-white/30 px-3.5 text-sm font-semibold hover:bg-white/10 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-forest">
            {l.name}
          </button>
        ))}
      </div>
    </div>
  );
}
