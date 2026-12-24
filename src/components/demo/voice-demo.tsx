"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, CircleCheck, CircleHelp, Hand, Headset, KeyRound, Mic, PhoneOff, Play, Receipt, RotateCcw, Send, Square, Volume2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceWeave } from "@/components/voice-weave";
import type { TransferDetail } from "@/lib/dialogue";
import { LANGUAGES, type LanguageId } from "@/lib/languages";
import { greetingFor } from "@/lib/phrases";
import { CONFIRM_ANSWERS, SCENARIOS, type Scenario, type ScenarioId } from "@/lib/scenarios";
import { cn } from "@/lib/utils";
import { TOPIC_LABELS } from "@/lib/topics";
import { useCall, type Status } from "./use-call";

const ICONS: Record<ScenarioId, typeof Wallet> = { balance: Wallet, send: Send, pin: KeyRound, status: Receipt, agent: Headset, greeting: Hand };

const STATUS_TEXT: Record<Status, string> = {
  idle: "Ready",
  listening: "Listening",
  transcribing: "Writing down what you said",
  thinking: "Kasa is thinking…",
  customer: "Sample caller speaking",
  speaking: "Kasa is answering",
};

const VOICE_TEXT = { natural: "Natural voice", device: "Preview voice from your device", english: "Voice preview in English", none: "Voice off: text only" };

/** The facts of a transfer, so amount and name can be checked at a glance. */
function TransferCard({ detail }: { detail: TransferDetail }) {
  const receipt = detail.kind === "receipt";
  const rows = [
    ["To", detail.number ? `${detail.name}, ${detail.number}` : detail.name],
    [receipt ? "New balance" : "Balance after", detail.balance],
    ...(detail.ref ? [["Reference", detail.ref]] : []),
  ];
  return (
    <div className="mt-3 rounded-md bg-secondary p-3.5 sm:min-w-72">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-forest">
        {receipt && <CircleCheck aria-hidden className="size-4 text-leaf" />}{receipt ? "Money sent" : "Check before sending"}
      </p>
      <p className="mt-1 font-display text-2xl font-semibold">{detail.amount}</p>
      <dl className="mt-2 grid gap-1 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-semibold tabular-nums">{value}</dd></div>
        ))}
      </dl>
    </div>
  );
}

function CallTimer({ startedAt }: { startedAt: number | null }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!startedAt) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [startedAt]);
  const seconds = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
  return <span className="tabular-nums">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</span>;
}

export function VoiceDemo({ initialLanguage, speechReady }: { initialLanguage: LanguageId; speechReady: boolean }) {
  const call = useCall(initialLanguage, speechReady);
  const { language, status, lines, partial } = call;
  const [draft, setDraft] = useState("");
  const [showEnglish, setShowEnglish] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  /** Follow new messages, unless the reader has scrolled up to look back. */
  const follow = useRef(true);
  const lastTop = useRef(0);
  const greeting = greetingFor(language.id);
  const busy = status !== "idle";
  const lastLine = lines.at(-1);
  const confirming = !call.scenarioId && lastLine?.detail?.kind === "confirm" && (status === "idle" || status === "speaking");
  const ongoing = Boolean(call.scenarioId) || !call.outcome || call.outcome === "open";
  const inCall = lines.length > 0 || partial !== "" || busy;

  useEffect(() => {
    const el = transcript.current;
    if (!inCall) follow.current = true;
    if (follow.current) el?.scrollTo({ top: inCall ? el.scrollHeight : 0, behavior: "smooth" });
  }, [lines, partial, status, inCall, call.sampleEnded]);

  // Hand over to the visitor. On touch screens this would open the keyboard over the call, so leave it to a tap.
  useEffect(() => {
    if (call.sampleEnded && matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [call.sampleEnded]);

  const onScroll = () => {
    const el = transcript.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 32) follow.current = true;
    else if (el.scrollTop < lastTop.current) follow.current = false;
    lastTop.current = el.scrollTop;
  };

  const send = (text: string) => {
    follow.current = true;
    call.send(text);
  };

  const play = (scenario: Scenario) => {
    void call.playScenario(scenario);
    // On a short screen the lower samples sit below the call, so bring the call into view.
    const box = panel.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > innerHeight)) panel.current?.scrollIntoView({ block: box.height > innerHeight ? "start" : "nearest", behavior: "smooth" });
  };

  const sendDraft = () => {
    send(draft);
    setDraft("");
  };

  const insert = (letter: string) => {
    const el = input.current;
    if (!el) return;
    const at = el.selectionStart ?? draft.length;
    setDraft(draft.slice(0, at) + letter + draft.slice(el.selectionEnd ?? at));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(at + 1, at + 1);
    });
  };

  const changeAmount = () => {
    call.interrupt();
    setDraft("Make it GH₵");
    input.current?.focus();
  };

  const scenarioButtons = SCENARIOS.map((s) => {
    const Icon = ICONS[s.id];
    return (
      <button
        key={s.id}
        type="button"
        onClick={() => play(s)}
        aria-pressed={call.scenarioId === s.id}
        className="group flex min-h-14 items-center gap-3 rounded-md border bg-card px-3 py-2.5 text-left transition-colors hover:border-leaf hover:bg-muted aria-pressed:border-leaf aria-pressed:bg-secondary"
      >
        <Icon aria-hidden className="size-5 shrink-0 text-leaf" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-tight font-semibold">{s.title}</span>
          <span className="mt-0.5 hidden text-xs text-muted-foreground lg:block">{s.detail}</span>
        </span>
        <Play aria-hidden className="hidden size-4 shrink-0 text-muted-foreground group-hover:text-leaf sm:block" />
      </button>
    );
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-7">
      <div className="flex min-w-0 flex-col gap-5">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-bold">Language</legend>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0">
            {LANGUAGES.map((l) => (
              <label
                key={l.id}
                className="relative flex h-11 shrink-0 cursor-pointer items-center rounded-md border border-input px-3.5 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-muted has-checked:border-forest has-checked:bg-forest has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring lg:last:col-span-2 lg:nth-[5]:col-span-2"
              >
                <input type="radio" name="language" value={l.id} checked={l.id === language.id} onChange={() => call.changeLanguage(l.id)} className="sr-only" />
                {l.name}
              </label>
            ))}
          </div>
        </fieldset>

        <section aria-labelledby="samples" className="hidden lg:block">
          <h2 id="samples" className="text-sm font-bold">Play a sample call</h2>
          <p className="mt-0.5 mb-2.5 text-sm text-muted-foreground">Pick one and the whole call plays by itself in {language.name}.</p>
          <div className="grid gap-2">{scenarioButtons}</div>
        </section>

        <p className="hidden text-sm text-muted-foreground lg:block">
          The wallet is simulated, so no real money moves. Calls are saved to the dashboard, with any PIN removed.
        </p>
      </div>

      <section ref={panel} aria-label="Call with Kasa" className="flex scroll-my-3 h-[min(44rem,calc(100dvh-15.5rem))] min-h-[32rem] min-w-0 flex-col overflow-hidden rounded-xl bg-forest text-white lg:sticky lg:top-3 lg:self-start lg:h-[min(46rem,calc(100dvh-12rem))]">
        <header className="flex items-center gap-3 border-b border-white/15 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">Kasa MoMo support</p>
            <p className="flex items-center gap-2 text-sm text-mist" role="status">
              <span aria-hidden className={cn("size-2 rounded-full", busy ? "bg-gold" : "bg-mist/60")} />
              {STATUS_TEXT[status]}
            </p>
          </div>
          <span className="text-sm text-mist"><CallTimer startedAt={call.startedAt} /></span>
          {inCall && (
            <Button variant="outlineInverse" size="sm" onClick={call.reset}>
              {ongoing ? <PhoneOff aria-hidden /> : <RotateCcw aria-hidden />}
              {ongoing ? "End call" : "New call"}
            </Button>
          )}
        </header>

        <div ref={transcript} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6" tabIndex={0} aria-label="Transcript">
          {!inCall ? (
            <div className="flex min-h-full flex-col justify-center gap-6">
              <div>
                <p lang={language.htmlLang} className="max-w-2xl font-display text-xl leading-snug font-medium text-balance sm:text-[2rem]">{greeting.text}</p>
                {greeting.english && showEnglish && <p className="mt-3 text-mist">{greeting.english}</p>}
              </div>
              <div className="lg:hidden">
                <p className="mb-2 text-sm text-mist">Play a sample call, or speak and type below.</p>
                <div className="grid grid-cols-2 gap-2 text-foreground">{scenarioButtons}</div>
              </div>
            </div>
          ) : (
            <ol className="flex flex-col gap-4" aria-live="polite">
              {lines.map((line) => (
                <li key={line.id} className={cn("flex max-w-[88%] animate-message flex-col sm:max-w-[75%]", line.role === "customer" ? "items-end self-end" : "items-start self-start")}>
                  <div className={cn("rounded-lg px-4 py-3", line.role === "customer" ? "rounded-br-none bg-gold text-accent-foreground" : "rounded-bl-none bg-white text-foreground")}>
                    <p lang={language.htmlLang} className="text-[1.0625rem] leading-relaxed">{line.text}</p>
                    {line.english && showEnglish && (
                      <p className={cn("mt-1.5 border-t pt-1.5 text-sm", line.role === "customer" ? "border-black/15 text-accent-foreground/80" : "text-muted-foreground")}>{line.english}</p>
                    )}
                    {line.detail && <TransferCard detail={line.detail} />}
                  </div>
                  <div className="mt-1 flex min-h-7 items-center gap-2 text-xs text-mist">
                    {line.role === "customer" && line.topic && <span>Understood as: {TOPIC_LABELS[line.topic]}</span>}
                    {line.role === "agent" && (
                      <button type="button" onClick={() => void call.replay(line)} className="flex items-center gap-1.5 rounded px-1 py-1.5 hover:text-white">
                        <Volume2 aria-hidden className={cn("size-3.5", call.playingId === line.id && "text-gold")} />
                        {call.playingId === line.id ? "Playing" : "Play again"}
                      </button>
                    )}
                  </div>
                </li>
              ))}
              {confirming && (
                <li className="flex animate-message flex-wrap gap-2">
                  <Button variant="accent" onClick={() => send(CONFIRM_ANSWERS[language.id].yes)}>Yes, send it</Button>
                  <Button variant="outlineInverse" onClick={changeAmount}>Change amount</Button>
                  <Button variant="outlineInverse" onClick={() => send(CONFIRM_ANSWERS[language.id].no)}>Cancel</Button>
                </li>
              )}
              {status === "thinking" && (
                <li className="flex animate-message items-center gap-3 self-start rounded-lg rounded-bl-none bg-white/10 px-4 py-3" aria-hidden>
                  <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="size-2 animate-bounce rounded-full bg-gold" style={{ animationDelay: `${i * 150}ms` }} />)}</span>
                  Kasa is thinking…
                </li>
              )}
              {partial && (
                <li className="max-w-[88%] self-end rounded-lg rounded-br-none border border-gold/70 px-4 py-3 text-[1.0625rem] sm:max-w-[75%]" aria-hidden>
                  {partial}<span className="ml-1 inline-block h-4 w-0.5 animate-pulse bg-gold align-middle" />
                </li>
              )}
              {call.sampleEnded && status === "idle" && (
                <li className="animate-message border-t border-white/15 pt-4 text-center text-sm text-mist">
                  That was the sample call. Your turn: type or speak below to carry on.
                </li>
              )}
            </ol>
          )}
        </div>

        {call.notice && (
          <p role="alert" className="mx-4 mb-3 flex gap-2 rounded-md bg-white px-3 py-2.5 text-sm text-foreground sm:mx-6">
            <CircleHelp aria-hidden className="mt-0.5 size-4 shrink-0 text-clay" />{call.notice}
          </p>
        )}

        {status === "listening" && !speechReady && !language.browserTag && (
          <p className="px-4 pb-3 text-sm text-mist sm:px-6">Your browser listens in English, so say it in English or mix. Kasa still answers in {language.name}.</p>
        )}

        <VoiceWeave level={call.level} rows={5} cell={11} idle={0.1} className="shrink-0" />

        <div className="bg-night px-4 pt-3 pb-4 sm:px-6">
          <form
            className="flex items-center gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              sendDraft();
            }}
          >
            {status === "listening" ? (
              <Button type="button" variant="accent" onClick={call.finishListening} className="size-14 rounded-full p-0" aria-label="Finish speaking"><Square className="size-5 fill-current" /></Button>
            ) : (
              <Button type="button" variant="accent" onClick={() => void call.listen()} className="size-14 rounded-full p-0" aria-label={`Speak in ${language.name}`}><Mic className="size-6" /></Button>
            )}
            <div className="flex h-12 min-w-0 flex-1 items-center rounded-md bg-white pr-1">
              <input
                ref={input}
                id="question"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  // Embedded pages can have form submission switched off, so Enter does not rely on it.
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  sendDraft();
                }}
                maxLength={300}
                autoComplete="off"
                lang={language.htmlLang}
                aria-label={`Type in ${language.name}`}
                placeholder={status === "listening" ? "Speak now" : `Type in ${language.name}`}
                className="h-full min-w-0 flex-1 rounded-md bg-transparent px-3.5 text-base text-foreground placeholder:text-muted-foreground"
              />
              <Button type="button" onClick={sendDraft} size="icon" className="size-10" disabled={!draft.trim()} aria-label="Send"><ArrowUp /></Button>
            </div>
          </form>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-mist">
            <div className="flex gap-1.5">
              {language.keys.map((k) => (
                <button key={k} type="button" onClick={() => insert(k)} aria-label={`Insert ${k}`} className="size-9 rounded border border-white/25 text-base text-white hover:bg-white/10">{k}</button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-4">
              {call.voice && <span>{VOICE_TEXT[call.voice]}</span>}
              {language.id !== "eng" && (
                <label className="flex min-h-9 cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={showEnglish} onChange={(e) => setShowEnglish(e.target.checked)} className="size-4 accent-[var(--gold)]" />
                  Show English
                </label>
              )}
            </div>
          </div>
        </div>
      </section>
      <p className="text-sm text-muted-foreground lg:hidden">The wallet is simulated, so no real money moves. Calls are saved to the dashboard, with any PIN removed.</p>
    </div>
  );
}
