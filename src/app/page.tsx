import Link from "next/link";
import { ArrowRight, Headset, KeyRound, Mic, Repeat2 } from "lucide-react";
import { GreetingPlayer } from "@/components/site/greeting-player";
import { PilotForm } from "@/components/site/pilot-form";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { Button } from "@/components/ui/button";
import { initialState, respond } from "@/lib/dialogue";
import { LANGUAGES } from "@/lib/languages";
import { SCENARIOS } from "@/lib/scenarios";
import { cn } from "@/lib/utils";

/** The sample call on this page comes from the same engine as the demo. */
function sampleCall() {
  const send = SCENARIOS.find((s) => s.id === "send")!;
  let state = initialState();
  return send.lines.twi.flatMap((text, i) => {
    const turn = respond(text, "twi", state, () => "KS-0000-0000");
    state = turn.state;
    return [
      { who: "Caller", text, english: send.english[i] },
      { who: "Kasa", text: turn.reply.text, english: turn.reply.english! },
    ];
  });
}

const SAFEGUARDS = [
  { icon: KeyRound, title: "It never asks for a PIN", body: "If a caller says or types theirs anyway, Kasa warns them and removes it before the call is saved." },
  { icon: Repeat2, title: "It repeats before it sends", body: "Kasa reads back the amount and the name, and waits for a clear yes. A correction is read back again." },
  { icon: Headset, title: "It knows when to stop", body: "Callers can ask for a person at any time. After three misunderstandings, Kasa hands over by itself." },
];

const LANGUAGE_COLOURS = ["bg-forest text-white", "bg-gold text-night", "bg-[#b53d21] text-white", "bg-[#b53d21] text-white", "bg-forest text-white", "bg-gold text-night"];

const PILOT = [
  ["Choose one kind of call", "Start with a question your agents answer all day, such as balances or PIN resets."],
  ["Connect a test system", "Kasa works against your sandbox first, so no customer money is involved."],
  ["Open it to a few callers", "Listen to the calls together, correct the wording in each language, then widen."],
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="overflow-hidden bg-forest text-white">
          <div className="wrap grid items-center gap-10 pt-10 pb-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-14 lg:pt-16 lg:pb-20">
            <div>
              <h1 className="font-display text-[clamp(2.3rem,4.6vw,3.7rem)] leading-[1.08] font-semibold">Speak. Be&nbsp;understood.</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#e2efe8]">
                Kasa is voice AI that answers mobile money and bank customers in the language they speak at home: Twi, Fante, Ga, Ewe, Pidgin or Ghanaian English.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="accent" size="lg"><Link href="/demo"><Mic aria-hidden />Try Demo</Link></Button>
                <Button asChild variant="outlineInverse" size="lg"><a href="#pilot">Request Pilot</a></Button>
              </div>
            </div>
            <GreetingPlayer />
          </div>
        </section>
        <div className="kente" aria-hidden />

        <section className="wrap grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16 lg:py-24">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <h2 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">No menu. No “press 1”. Just talk.</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              A customer says what they need, mixing in English the way people do. Kasa works out the request, checks the details and finishes the job on the same call.
            </p>
            <Link href="/demo" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-forest underline decoration-gold decoration-2 underline-offset-4 hover:decoration-forest">
              Hear this call in the demo <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <ol className="flex flex-col gap-3" aria-label="Sample call in Asante Twi">
            {sampleCall().map((line, i) => (
              <li key={i} className={cn("max-w-[90%] rounded-lg px-5 py-4 sm:max-w-[82%]", line.who === "Caller" ? "self-end rounded-br-none bg-gold text-night" : "self-start rounded-bl-none bg-forest text-white")}>
                <span className="text-sm font-semibold opacity-80">{line.who}</span>
                <p lang="tw" className="mt-0.5 text-lg leading-snug font-medium">{line.text}</p>
                <p className="mt-2 text-sm opacity-85">{line.english}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="languages" className="bg-muted py-16 lg:py-24">
          <div className="wrap">
            <h2 className="max-w-3xl font-display text-3xl leading-tight font-semibold sm:text-4xl">Six ways to be understood, from day one</h2>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Each language has its own words and its own way of being polite. Pick one and place a call.</p>
            <ul className="mt-9 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {LANGUAGES.map((l, i) => (
                <li key={l.id}>
                  <Link href={`/demo?language=${l.id}`} className={cn("group flex h-full min-h-44 flex-col p-6", LANGUAGE_COLOURS[i])}>
                    <span lang={l.htmlLang} className="font-display text-2xl leading-tight font-semibold">{l.greeting}</span>
                    <span className="mt-auto flex items-end justify-between gap-3 pt-8">
                      <span><span className="block font-bold">{l.name}</span><span className="text-sm">{l.region}</span></span>
                      <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wrap py-16 lg:py-24">
          <h2 className="max-w-3xl font-display text-3xl leading-tight font-semibold sm:text-4xl">Careful with other people’s money</h2>
          <dl className="mt-10 grid gap-x-10 gap-y-9 md:grid-cols-3">
            {SAFEGUARDS.map(({ icon: Icon, title, body }) => (
              <div key={title}>
                <dt className="text-lg font-bold"><Icon aria-hidden className="mb-3 size-8 text-leaf" strokeWidth={1.75} />{title}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="pilot" className="scroll-mt-0 bg-forest text-white">
          <div className="wrap grid gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
            <div>
              <h2 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">Start with one kind of call</h2>
              <ol className="mt-8 flex flex-col gap-6">
                {PILOT.map(([title, body], i) => (
                  <li key={title} className="flex gap-4">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center bg-gold font-bold text-night">{i + 1}</span>
                    <div><h3 className="text-lg font-bold">{title}</h3><p className="mt-1 leading-relaxed text-[#dcebe3]">{body}</p></div>
                  </li>
                ))}
              </ol>
            </div>
            <PilotForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
