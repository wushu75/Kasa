import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { CallPanel } from "@/components/dashboard/call-panel";
import { CallMeta, CallTranscript, callTitle } from "@/components/dashboard/call-transcript";
import { DailyColumns, LanguageBars } from "@/components/dashboard/charts";
import { OutcomeBadge } from "@/components/dashboard/outcome-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { DAY, dayKey, formatWhen } from "@/lib/format";
import { getLanguage, LANGUAGES, type LanguageId } from "@/lib/languages";
import { TOPIC_LABELS } from "@/lib/topics";
import { cn } from "@/lib/utils";
import { allCalls, clearLive, findCall } from "./store";

const chip = "inline-flex h-10 shrink-0 items-center rounded-md border border-input px-3.5 text-sm font-semibold hover:bg-muted aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white";
const PAGE = 15;

export function Dashboard({ callId, onOpenCall, onCallClosed }: { callId: string | null; onOpenCall: (id: string) => void; onCallClosed: () => void }) {
  const [liveOnly, setLiveOnly] = useState(false);
  const [language, setLanguage] = useState<LanguageId | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [, refresh] = useState(0);

  const everything = allCalls();
  const liveCount = everything.filter((c) => !c.isSample).length;
  const calls = everything.filter((c) => !liveOnly || !c.isSample);
  const list = calls.filter((c) => !language || c.language === language);
  const resolved = calls.filter((c) => c.outcome === "resolved").length;
  const finished = calls.filter((c) => c.outcome !== "open").length;
  const languages = LANGUAGES.map((l) => ({ id: l.id, name: l.name, count: calls.filter((c) => c.language === l.id).length })).sort((a, b) => b.count - a.count);
  const today = new Date(`${dayKey(new Date())}T00:00:00Z`).getTime();
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(today - (13 - i) * DAY);
    return { date, count: calls.filter((c) => dayKey(new Date(c.createdAt)) === dayKey(date)).length };
  });
  const stats = [
    { label: "Conversations", value: String(calls.length), note: "All time" },
    { label: "Languages used", value: `${languages.filter((l) => l.count).length} of ${LANGUAGES.length}`, note: "All time" },
    { label: "Resolved by Kasa", value: finished ? `${Math.round((resolved / finished) * 100)}%` : "–", note: finished ? `${resolved} of ${finished} finished calls` : "No finished calls yet" },
    { label: "Your calls", value: String(liveCount), note: "Saved in this browser only" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">Conversations</h1>
          {!liveOnly && <p className="mt-1.5 text-sm text-muted-foreground">Includes {everything.length - liveCount} sample calls, marked “Sample”.</p>}
        </div>
        <div role="group" aria-label="Calls to include" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!liveOnly} onClick={() => setLiveOnly(false)} className={chip}>All calls</button>
          <button type="button" aria-pressed={liveOnly} onClick={() => setLiveOnly(true)} className={chip}>Live only</button>
          {liveOnly && liveCount > 0 && <button type="button" onClick={() => { clearLive(); refresh((n) => n + 1); }} className={chip}>Delete my calls</button>}
        </div>
      </div>

      <dl className="mt-7 grid grid-cols-2 border-y lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={cn("flex flex-col py-5 pr-4", i % 2 && "border-l pl-4 sm:pl-6", i === 2 && "lg:border-l lg:pl-6", i > 1 && "border-t lg:border-t-0")}>
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{s.value}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <Card><CardTitle>Conversations per day, last 14 days</CardTitle><DailyColumns data={days} /></Card>
        <Card><CardTitle>Conversations by language</CardTitle><LanguageBars data={languages} /></Card>
      </div>

      <section aria-labelledby="calls" className="mt-10">
        <h2 id="calls" className="text-xl font-bold">Past calls</h2>
        <p className="mt-1 text-sm text-muted-foreground">Select a call to read the full conversation and hear Kasa’s replies.</p>
        <div role="group" aria-label="Filter by language" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" aria-pressed={!language} onClick={() => setLanguage(null)} className={chip}>All languages</button>
          {LANGUAGES.map((l) => <button key={l.id} type="button" aria-pressed={language === l.id} onClick={() => setLanguage(l.id)} className={chip}>{l.name}</button>)}
        </div>
        {list.length === 0 ? (
          <div className="mt-5 rounded-lg bg-muted px-6 py-12 text-center">
            <p className="font-semibold">No calls here yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Calls you make in the demo show up here.</p>
            <Button asChild className="mt-5"><a href={language ? `#demo-${language}` : "#demo"}>Try the demo</a></Button>
          </div>
        ) : (
          <ul className="mt-4 divide-y border-y">
            {list.slice(0, shown).map((c) => {
              const l = getLanguage(c.language);
              return (
                <li key={c.id}>
                  <a
                    href={`#call-${c.id}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                      e.preventDefault();
                      onOpenCall(c.id);
                    }}
                    className="group relative grid gap-x-5 gap-y-2 py-4 pr-8 pl-1 transition-colors hover:bg-muted md:grid-cols-[8.5rem_minmax(0,1fr)] md:items-center md:pr-10 md:pl-3 lg:grid-cols-[8.5rem_minmax(0,1fr)_13rem_14rem]"
                  >
                    <span className="flex items-center justify-between gap-2 text-sm text-muted-foreground md:block">{formatWhen(new Date(c.createdAt))}<span className="md:block md:font-semibold md:text-foreground">{l.name}</span></span>
                    <span lang={l.htmlLang} className="min-w-0 font-medium md:truncate">{c.messages[0]?.text}</span>
                    <span className="text-sm text-muted-foreground">{c.topic ? TOPIC_LABELS[c.topic] : "Other"}, {c.messages.length} lines</span>
                    <span className="flex flex-wrap gap-1.5"><OutcomeBadge outcome={c.outcome} />{c.isSample && <Badge variant="gold">Sample</Badge>}</span>
                    <ChevronRight aria-hidden className="absolute top-1/2 right-1 size-5 -translate-y-1/2 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-leaf md:right-3" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
        {list.length > shown && <Button variant="outline" className="mt-4" onClick={() => setShown(shown + PAGE)}>Show more calls</Button>}
      </section>
      {callId && <OpenCall key={callId} id={callId} onClosed={onCallClosed} />}
    </>
  );
}

/** Shows a call over the list, or says so when the link points at a call from another browser. */
function OpenCall({ id, onClosed }: { id: string; onClosed: () => void }) {
  const call = findCall(id);
  if (!call) return <CallPanel title="Call not found" onClosed={onClosed}><p>This call is not saved in this browser.</p></CallPanel>;
  return (
    <CallPanel title={callTitle(call)} meta={<CallMeta call={call} className="mt-2.5 text-mist" />} onClosed={onClosed}>
      <CallTranscript call={call} />
    </CallPanel>
  );
}
