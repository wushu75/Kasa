"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { stopSpeaking } from "@/lib/client/audio";

/** Side panel over the call list. It slides out first, then onClosed takes the visitor back to the list. */
export function CallPanel({ title, meta, onClosed, children }: { title: string; meta?: ReactNode; onClosed: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  /** The row that opened the panel. It has no Dialog.Trigger, so focus is handed back here. */
  const opener = useRef<HTMLElement | null>(null);
  const close = () => {
    stopSpeaking();
    setOpen(false);
  };
  // Leave even if the browser never reports the end of the slide-out animation.
  const finish = useRef(onClosed);
  useEffect(() => {
    finish.current = onClosed;
  });
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => finish.current(), 220);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-night/60 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener.current?.focus({ preventScroll: true });
          }}
          className="fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-background shadow-2xl outline-none data-[state=closed]:animate-panel-out data-[state=open]:animate-panel-in sm:max-w-xl"
        >
          <header className="shrink-0 bg-forest px-4 pt-3 pb-5 text-white sm:px-6">
            <div className="flex items-center justify-between">
              <Dialog.Close className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded px-2 text-sm font-semibold hover:bg-white/10"><ArrowLeft aria-hidden className="size-4" />Back to list</Dialog.Close>
              <Dialog.Close aria-label="Close" className="-mr-2 grid size-11 place-items-center rounded hover:bg-white/10"><X aria-hidden className="size-5" /></Dialog.Close>
            </div>
            <Dialog.Title className="mt-2 font-display text-xl font-semibold sm:text-2xl">{title}</Dialog.Title>
            {meta}
          </header>
          <div aria-hidden className="kente shrink-0" />
          <div tabIndex={0} role="region" aria-label="Transcript" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 focus-visible:-outline-offset-2 sm:px-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
