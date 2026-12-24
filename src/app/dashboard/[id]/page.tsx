import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CallMeta, CallTranscript, callTitle } from "@/components/dashboard/call-transcript";
import { getCall } from "@/lib/calls";

export const metadata: Metadata = { title: "Call transcript" };

export default async function ConversationPage({ params }: PageProps<"/dashboard/[id]">) {
  const { id } = await params;
  const call = await getCall(id);
  if (!call) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"><ArrowLeft aria-hidden className="size-4" />Back to list</Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">{callTitle(call)}</h1>
      <CallMeta call={call} className="mt-3 mb-8 text-muted-foreground" />
      <CallTranscript call={call} />
    </div>
  );
}
