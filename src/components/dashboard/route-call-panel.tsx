"use client";

import type { ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { CallPanel } from "./call-panel";

/** The panel is only ever opened from the list, so going back always lands there, at the same scroll position. */
export function RouteCallPanel(props: Omit<ComponentProps<typeof CallPanel>, "onClosed">) {
  const router = useRouter();
  return <CallPanel {...props} onClosed={() => router.back()} />;
}
