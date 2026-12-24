import Link from "next/link";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="wrap flex-1 py-24">
        <h1 className="font-display text-3xl font-semibold">This page does not exist</h1>
        <p className="mt-3 text-muted-foreground">The link may be old, or the call may have been deleted.</p>
        <Button asChild className="mt-6"><Link href="/">Go to the home page</Link></Button>
      </main>
      <SiteFooter />
    </>
  );
}
