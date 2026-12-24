import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Home from "@/app/page";
import { VoiceDemo } from "@/components/demo/voice-demo";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { isLanguageId } from "@/lib/languages";
import { Dashboard } from "./dashboard";
import { installLocalApi } from "./store";

const SECTIONS = ["languages", "pilot"];
const onDashboard = (hash: string) => hash === "dashboard" || hash.startsWith("call-");
const readHash = () => location.hash.slice(1);

function App() {
  const [hash, setHash] = useState(readHash);
  const previous = useRef<string | null>(null);
  /** The open call was reached from the list, so the browser can simply go back to it. */
  const cameFromList = useRef(false);

  useEffect(() => {
    const onChange = () => setHash(readHash());
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);

  useEffect(() => {
    const from = previous.current;
    previous.current = hash;
    cameFromList.current = from === "dashboard" && hash.startsWith("call-");
    // Opening or closing a call leaves the list where it was.
    if (from !== null && onDashboard(from) && onDashboard(hash)) return;
    if (SECTIONS.includes(hash)) document.getElementById(hash)?.scrollIntoView();
    else scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  // The page changes first and the address follows, so a viewer that blocks address changes cannot stop a call opening or closing.
  const openCall = (id: string) => {
    setHash(`call-${id}`);
    location.hash = `call-${id}`;
  };

  const closeCall = () => {
    setHash("dashboard");
    if (cameFromList.current && onDashboard(readHash())) history.back();
    else location.replace("#dashboard");
  };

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
        <main className="wrap flex-1 py-8 lg:py-10"><Dashboard callId={view === "call" ? rest.join("-") : null} onOpenCall={openCall} onCallClosed={closeCall} /></main>
        <SiteFooter />
      </>
    );
  }
  return <Home />;
}

installLocalApi();
createRoot(document.getElementById("root")!).render(<App />);
