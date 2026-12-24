import { Check, Ellipsis, Headset } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { OUTCOME_LABELS } from "@/lib/topics";

export function OutcomeBadge({ outcome }: { outcome: string }) {
  const Icon = outcome === "resolved" ? Check : outcome === "handoff" ? Headset : Ellipsis;
  return <Badge variant={outcome === "resolved" ? "default" : outcome === "handoff" ? "clay" : "outline"}><Icon aria-hidden />{OUTCOME_LABELS[outcome] ?? outcome}</Badge>;
}
