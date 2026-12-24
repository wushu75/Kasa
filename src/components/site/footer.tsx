import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-night text-white">
      <div className="kente" aria-hidden />
      <div className="wrap flex flex-wrap items-center gap-x-10 gap-y-5 py-9">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-mist">Speak. Be understood.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1 text-sm sm:ml-auto">
          {[["Languages", "/#languages"], ["Demo", "/demo"], ["Dashboard", "/dashboard"], ["Request pilot", "/#pilot"]].map(([label, href]) => (
            <Link key={href} href={href} prefetch={false} className="py-2 text-mist hover:text-white">{label}</Link>
          ))}
        </nav>
        <p className="w-full text-sm text-mist">Built for Ghana. Kasa means “speak” in Twi.</p>
      </div>
    </footer>
  );
}
