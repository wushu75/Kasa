import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OutcomeBadge } from "@/components/dashboard/outcome-badge";
import { PlayLine } from "@/components/dashboard/play-line";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { getLanguage } from "@/lib/languages";
import { formatWhen } from "@/lib/format";
import { TOPIC_LABELS } from "@/lib/topics";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Call transcript" };

const SOURCES: Record<string, string> = { typed: "Caller, typed", voice: "Caller, spoken", scenario: "Sample caller" };

export default async function ConversationPage({ params }: PageProps<"/dashboard/[id]">) {
  const { id } = await params;
  const call = await db.conversation.findUnique({ where: { id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
  if (!call) notFound();
  const language = getLanguage(call.language);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"><ArrowLeft aria-hidden className="size-4" />All calls</Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">{call.topic ? TOPIC_LABELS[call.topic] : "Call"} in {language.name}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{formatWhen(call.createdAt)}<OutcomeBadge outcome={call.outcome} />{call.isSample && <Badge variant="gold">Sample</Badge>}</div>
      <ol className="mt-8 flex flex-col gap-5">
        {call.messages.map((m) => (
          <li key={m.id} className={cn("max-w-[88%] sm:max-w-[78%]", m.role === "customer" ? "self-end" : "self-start")}>
            <div className="mb-1 flex min-h-9 items-center gap-2 text-sm text-muted-foreground">{m.role === "agent" ? "Kasa" : SOURCES[m.source]}{m.role === "agent" && <PlayLine id={m.id} text={m.text} language={language} />}</div>
            <div className={cn("rounded-lg px-4 py-3", m.role === "customer" ? "rounded-br-none bg-gold text-night" : "rounded-bl-none bg-forest text-white")}>
              <p lang={language.htmlLang} className="leading-relaxed">{m.text}</p>
              {m.english && <p className="mt-1.5 text-sm opacity-85">{m.english}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
