import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Home from "@/app/page";
import { VoiceDemo } from "@/components/demo/voice-demo";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { isLanguageId } from "@/lib/languages";
import { CallTranscript, Dashboard } from "./dashboard";
import { installLocalApi } from "./store";

const SECTIONS = ["languages", "pilot"];
const readHash = () => location.hash.slice(1);

function App() {
  const [hash, setHash] = useState(readHash);

  useEffect(() => {
    const onChange = () => setHash(readHash());
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);

  useEffect(() => {
    if (SECTIONS.includes(hash)) document.getElementById(hash)?.scrollIntoView();
    else scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  const [view, ...rest] = hash.split("-");
  if (view === "demo") {
    const language = isLanguageId(rest[0]) ? rest[0] : "twi";
    return (
      <>
        <SiteHeader />
        <main className="wrap py-6 sm:py-8">
          <h1 className="mb-5 font-display text-xl font-semibold sm:text-2xl">Talk to Kasa</h1>
          <VoiceDemo key={language} initialLanguage={language} speechReady={false} />
        </main>
        <SiteFooter />
      </>
    );
  }
  if (view === "dashboard" || view === "call") {
    return (
      <>
        <SiteHeader />
        <main className="wrap flex-1 py-8 lg:py-10">{view === "call" ? <CallTranscript id={rest.join("-")} /> : <Dashboard />}</main>
        <SiteFooter />
      </>
    );
  }
  return <Home />;
}

installLocalApi();
createRoot(document.getElementById("root")!).render(<App />);
