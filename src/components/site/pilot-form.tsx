"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PilotForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [thanks, setThanks] = useState({ title: "Thank you. We’ve received your request.", message: "Someone from the Kasa team will contact you within 1 business day." });
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState("sending");
    setError(null);
    try {
      const response = await fetch("/api/pilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const body = await response.json();
      if (response.ok) {
        if (body.thanks) setThanks(body.thanks);
        return setState("sent");
      }
      setError({ message: body.error, field: body.field });
      if (body.field) form.querySelector<HTMLElement>(`[name="${body.field}"]`)?.focus();
    } catch {
      setError({ message: "Your request was not sent. Check your connection and try again." });
    }
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div role="status" className="flex min-h-72 flex-col items-start justify-center gap-3 rounded-xl bg-white p-6 text-foreground sm:p-8">
        <CircleCheck aria-hidden className="size-9 text-leaf" />
        <p className="font-display text-xl font-semibold">{thanks.title}</p>
        <p className="text-muted-foreground">{thanks.message}</p>
      </div>
    );
  }

  const invalid = (field: string) => ({ "aria-invalid": error?.field === field || undefined, "aria-describedby": error?.field === field ? "pilot-error" : undefined });

  return (
    <form onSubmit={submit} className="grid items-end gap-4 rounded-xl bg-white p-5 text-foreground sm:grid-cols-2 sm:p-8">
      <div><Label htmlFor="name">Full Name</Label><Input id="name" name="name" autoComplete="name" required maxLength={100} {...invalid("name")} /></div>
      <div><Label htmlFor="organisation">Company / Organisation</Label><Input id="organisation" name="organisation" autoComplete="organization" required maxLength={120} {...invalid("organisation")} /></div>
      <div><Label htmlFor="email">Work Email</Label><Input id="email" name="email" type="email" autoComplete="email" required maxLength={200} {...invalid("email")} /></div>
      <div><Label htmlFor="phone">Phone Number (WhatsApp preferred)</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="024 123 4567" required maxLength={30} {...invalid("phone")} /></div>
      <div className="sm:col-span-2"><Label htmlFor="message">What kind of calls do you want to automate first? (optional)</Label><Input id="message" name="message" placeholder="Balance checks, PIN resets" maxLength={500} {...invalid("message")} /></div>
      {error && <p id="pilot-error" role="alert" className="text-sm font-semibold text-destructive sm:col-span-2">{error.message}</p>}
      <Button type="submit" size="lg" className="sm:col-span-2" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request Pilot Access"}</Button>
    </form>
  );
}
