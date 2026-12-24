import { CallMeta, CallTranscript, callTitle } from "@/components/dashboard/call-transcript";
import { RouteCallPanel } from "@/components/dashboard/route-call-panel";
import { getCall } from "@/lib/calls";

/** A call opened from the list slides over it. Opening its address directly shows the full page instead. */
export default async function CallPanelPage({ params }: PageProps<"/dashboard/[id]">) {
  const { id } = await params;
  const call = await getCall(id);
  if (!call) return <RouteCallPanel title="Call not found"><p>This call is no longer saved.</p></RouteCallPanel>;
  return (
    <RouteCallPanel title={callTitle(call)} meta={<CallMeta call={call} className="mt-2.5 text-mist" />}>
      <CallTranscript call={call} />
    </RouteCallPanel>
  );
}
