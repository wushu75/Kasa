"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export function PilotForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [thanks, setThanks] = useState({ title: "Medaase. We have your request.", message: "We will reply by email to plan your pilot." });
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
    <form onSubmit={submit} className="grid gap-4 rounded-xl bg-white p-5 text-foreground sm:grid-cols-2 sm:p-8">
      <div><Label htmlFor="name">Your name</Label><Input id="name" name="name" autoComplete="name" required maxLength={100} {...invalid("name")} /></div>
      <div><Label htmlFor="organisation">Organisation</Label><Input id="organisation" name="organisation" autoComplete="organization" required maxLength={120} {...invalid("organisation")} /></div>
      <div><Label htmlFor="email">Work email</Label><Input id="email" name="email" type="email" autoComplete="email" required maxLength={200} {...invalid("email")} /></div>
      <div><Label htmlFor="phone">Phone (optional)</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} {...invalid("phone")} /></div>
      <div className="sm:col-span-2">
        <Label htmlFor="useCase">Where would you use Kasa?</Label>
        <NativeSelect id="useCase" name="useCase" defaultValue="momo">
          <option value="momo">Mobile money support</option>
          <option value="bank">Bank customer service</option>
          <option value="telco">Telecoms support</option>
          <option value="other">Something else</option>
        </NativeSelect>
      </div>
      <div className="sm:col-span-2"><Label htmlFor="message">What do your customers call about most? (optional)</Label><Textarea id="message" name="message" maxLength={1500} /></div>
      {error && <p id="pilot-error" role="alert" className="text-sm font-semibold text-destructive sm:col-span-2">{error.message}</p>}
      <Button type="submit" size="lg" className="sm:col-span-2" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Request pilot"}</Button>
    </form>
  );
}
