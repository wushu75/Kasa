import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";

export function SiteHeader() {
  return (
    <header className="bg-forest text-white">
      <div className="wrap flex h-16 items-center gap-6">
        <Logo />
        <nav aria-label="Main" className="ml-auto flex items-center gap-1 text-sm font-semibold sm:gap-2">
          <Link href="/#languages" className="hidden rounded px-3 py-2.5 hover:bg-white/10 md:block">Languages</Link>
          <Link href="/demo" className="rounded px-3 py-2.5 hover:bg-white/10">Demo</Link>
          <Link href="/dashboard" prefetch={false} className="hidden rounded px-3 py-2.5 hover:bg-white/10 min-[420px]:block">Dashboard</Link>
          <Button asChild variant="accent" size="sm" className="ml-2 h-10"><Link href="/#pilot">Request pilot</Link></Button>
        </nav>
      </div>
    </header>
  );
}
