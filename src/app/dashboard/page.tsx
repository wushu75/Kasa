import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DailyColumns, LanguageBars } from "@/components/dashboard/charts";
import { OutcomeBadge } from "@/components/dashboard/outcome-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { getLanguage, isLanguageId, LANGUAGES } from "@/lib/languages";
import { getDashboard, PAGE_SIZE } from "@/lib/stats";
import { TOPIC_LABELS } from "@/lib/topics";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const chip = "inline-flex h-10 shrink-0 items-center rounded-md border border-input px-3.5 text-sm font-semibold hover:bg-muted aria-[current=true]:border-forest aria-[current=true]:bg-forest aria-[current=true]:text-white";

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const query = await searchParams;
  const liveOnly = query.show === "live";
  const language = isLanguageId(query.language) ? query.language : null;
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const data = await getDashboard({ liveOnly, language, page });
  const showLeads = Boolean(process.env.DASHBOARD_PASSWORD);
  const [leadCount, leads] = await Promise.all([db.pilotRequest.count(), showLeads ? db.pilotRequest.findMany({ orderBy: { createdAt: "desc" }, take: 20 }) : []]);

  const href = (next: { show?: string | null; language?: string | null; page?: number }) => {
    const merged = { show: liveOnly ? "live" : null, language, page: 1, ...next };
    const params = new URLSearchParams();
    if (merged.show) params.set("show", merged.show);
    if (merged.language) params.set("language", merged.language);
    if (merged.page > 1) params.set("page", String(merged.page));
    return `/dashboard${params.size ? `?${params}` : ""}`;
  };

  const finished = data.resolved + data.handoff;
  const stats = [
    { label: "Conversations", value: String(data.total), note: "All time" },
    { label: "Languages used", value: `${data.languages.filter((l) => l.count).length} of ${LANGUAGES.length}`, note: "All time" },
    { label: "Resolved by Kasa", value: finished ? `${Math.round((data.resolved / finished) * 100)}%` : "–", note: finished ? `${data.resolved} of ${finished} finished calls` : "No finished calls yet" },
    { label: "Pilot requests", value: String(leadCount), note: showLeads ? "Listed below" : "Set DASHBOARD_PASSWORD to see details" },
  ];
  const pages = Math.max(1, Math.ceil(data.matching / PAGE_SIZE));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">Conversations</h1>
          {!liveOnly && data.sampleCount > 0 && <p className="mt-1.5 text-sm text-muted-foreground">Includes {data.sampleCount} sample calls, marked “Sample”.</p>}
        </div>
        <nav aria-label="Calls to include" className="flex gap-2">
          <Link href={href({ show: null })} aria-current={!liveOnly} className={chip}>All calls</Link>
          <Link href={href({ show: "live" })} aria-current={liveOnly} className={chip}>Live only</Link>
        </nav>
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
        <Card><CardTitle>Conversations per day, last 14 days</CardTitle><DailyColumns data={data.days} /></Card>
        <Card><CardTitle>Conversations by language</CardTitle><LanguageBars data={data.languages} /></Card>
      </div>

      <section aria-labelledby="calls" className="mt-10">
        <h2 id="calls" className="text-xl font-bold">Past calls</h2>
        <p className="mt-1 text-sm text-muted-foreground">Select a call to read the full conversation and hear Kasa’s replies.</p>
        <nav aria-label="Filter by language" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={href({ language: null })} scroll={false} aria-current={!language} className={chip}>All languages</Link>
          {LANGUAGES.map((l) => <Link key={l.id} href={href({ language: l.id })} scroll={false} aria-current={language === l.id} className={chip}>{l.name}</Link>)}
        </nav>

        {data.conversations.length === 0 ? (
          <div className="mt-5 rounded-lg bg-muted px-6 py-12 text-center">
            <p className="font-semibold">No calls here yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Calls made in the demo show up as soon as they start.</p>
            <Button asChild className="mt-5"><Link href={language ? `/demo?language=${language}` : "/demo"}>Try the demo</Link></Button>
          </div>
        ) : (
          <ul className="mt-4 divide-y border-y">
            {data.conversations.map((c) => (
              <li key={c.id}>
                <Link href={`/dashboard/${c.id}`} scroll={false} className="group relative grid gap-x-5 gap-y-2 py-4 pr-8 pl-1 transition-colors hover:bg-muted md:grid-cols-[8.5rem_minmax(0,1fr)] md:items-center md:pr-10 md:pl-3 lg:grid-cols-[8.5rem_minmax(0,1fr)_13rem_14rem]">
                  <span className="flex items-center justify-between gap-2 text-sm text-muted-foreground md:block">{formatWhen(c.createdAt)}<span className="md:block md:font-semibold md:text-foreground">{getLanguage(c.language).name}</span></span>
                  <span lang={getLanguage(c.language).htmlLang} className="min-w-0 font-medium md:truncate">{c.messages[0]?.text}</span>
                  <span className="text-sm text-muted-foreground">{c.topic ? TOPIC_LABELS[c.topic] : "Other"}, {c._count.messages} lines</span>
                  <span className="flex flex-wrap gap-1.5"><OutcomeBadge outcome={c.outcome} />{c.isSample && <Badge variant="gold">Sample</Badge>}</span>
                  <ChevronRight aria-hidden className="absolute top-1/2 right-1 size-5 -translate-y-1/2 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-leaf md:right-3" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">
            {page > 1 ? <Link href={href({ page: page - 1 })} scroll={false} className={chip}>Newer</Link> : <span />}
            <span className="text-muted-foreground">Page {page} of {pages}</span>
            {page < pages ? <Link href={href({ page: page + 1 })} scroll={false} className={chip}>Older</Link> : <span />}
          </nav>
        )}
      </section>

      {leads.length > 0 && (
        <section aria-labelledby="leads" className="mt-12">
          <h2 id="leads" className="text-xl font-bold">Pilot requests</h2>
          <ul className="mt-4 divide-y border-y">
            {leads.map((l) => (
              <li key={l.id} className="grid gap-1 px-1 py-4 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-5 md:px-3">
                <span className="text-sm text-muted-foreground">{formatWhen(l.createdAt)}</span>
                <span className="min-w-0"><strong>{l.name}</strong>, {l.organisation}<br /><a href={`mailto:${l.email}`} className="text-sm break-all underline">{l.email}</a>{l.phone && <span className="text-sm">, {l.phone}</span>}</span>
                <span className="min-w-0 text-sm break-words text-muted-foreground">{l.message || "No message"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
