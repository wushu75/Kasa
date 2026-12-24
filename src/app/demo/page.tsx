import type { Metadata } from "next";
import { VoiceDemo } from "@/components/demo/voice-demo";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { isLanguageId } from "@/lib/languages";
import { speechConfigured } from "@/lib/speech";

export const metadata: Metadata = {
  title: "Voice demo",
  description: "Call Kasa in Twi, Fante, Ga, Ewe, Pidgin or Ghanaian English. Check a balance, send money, or reset a PIN.",
};

export default async function DemoPage({ searchParams }: PageProps<"/demo">) {
  const { language } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="wrap py-6 sm:py-8">
        <h1 className="mb-5 font-display text-xl font-semibold sm:text-2xl">Talk to Kasa</h1>
        <VoiceDemo initialLanguage={isLanguageId(language) ? language : "twi"} speechReady={speechConfigured()} />
      </main>
      <SiteFooter />
    </>
  );
}
