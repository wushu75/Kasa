import { OutcomeBadge } from "@/components/dashboard/outcome-badge";
import { PlayLine } from "@/components/dashboard/play-line";
import { Badge } from "@/components/ui/badge";
import { formatTime, formatWhen } from "@/lib/format";
import { getLanguage } from "@/lib/languages";
import { TOPIC_LABELS } from "@/lib/topics";
import { cn } from "@/lib/utils";

export type TranscriptMessage = { id: string; role: string; text: string; english: string | null; source: string; createdAt: Date | number };
export type TranscriptCall = { language: string; topic: string | null; outcome: string; isSample: boolean; createdAt: Date | number; messages: TranscriptMessage[] };

const SOURCES: Record<string, string> = { typed: "Caller, typed", voice: "Caller, spoken", scenario: "Sample caller" };

export const callTitle = (call: TranscriptCall) => `${call.topic ? TOPIC_LABELS[call.topic] : "Call"} in ${getLanguage(call.language).name}`;

export function CallMeta({ call, className }: { call: TranscriptCall; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 text-sm", className)}>
      <span className="mr-1">{formatWhen(new Date(call.createdAt))}</span>
      <OutcomeBadge outcome={call.outcome} />
      {call.isSample && <Badge variant="gold">Sample</Badge>}
    </div>
  );
}

/** Every line of a call, with who spoke, the language and the time. */
export function CallTranscript({ call }: { call: TranscriptCall }) {
  const language = getLanguage(call.language);
  return (
    <ol className="flex flex-col gap-6">
      {call.messages.map((m) => {
        const agent = m.role === "agent";
        const at = new Date(m.createdAt);
        return (
          <li key={m.id} className={cn("flex max-w-[88%] flex-col sm:max-w-[80%]", agent ? "items-start self-start" : "items-end self-end")}>
            <p className="mb-1.5 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{agent ? "Kasa" : SOURCES[m.source] ?? "Caller"}</span>
              {" · "}{language.name}{" · "}<time dateTime={at.toISOString()} className="tabular-nums">{formatTime(at)}</time>
            </p>
            <div className={cn("rounded-lg px-4 py-3", agent ? "rounded-bl-none bg-forest text-white" : "rounded-br-none bg-gold text-night")}>
              <p lang={language.htmlLang} className="leading-relaxed">{m.text}</p>
              {m.english && <p className={cn("mt-1.5 border-t pt-1.5 text-sm", agent ? "border-white/20 text-mist" : "border-black/15 text-night/80")}>{m.english}</p>}
            </div>
            {agent && <PlayLine id={m.id} text={m.text} english={m.english} language={language} />}
          </li>
        );
      })}
    </ol>
  );
}
