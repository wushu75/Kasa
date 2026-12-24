import "server-only";

export type PilotLead = { id: string; name: string; organisation: string; email: string; phone: string; message?: string };

const oneLine = (s: string) => s.replace(/\s+/g, " ");

/**
 * Emails the Kasa team about a new pilot request, through Resend.
 * Never throws: the request is already saved, so a mail problem must not fail the form.
 */
export async function notifyPilotRequest(lead: PilotLead): Promise<"sent" | "skipped" | "failed"> {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.PILOT_NOTIFY_EMAIL?.trim();
  if (!key || !to) {
    console.warn(`Pilot request ${lead.id} saved, but not emailed: set ${[!key && "RESEND_API_KEY", !to && "PILOT_NOTIFY_EMAIL"].filter(Boolean).join(" and ")} in .env.`);
    return "skipped";
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `pilot-${lead.id}` },
      body: JSON.stringify({
        from: process.env.PILOT_FROM_EMAIL?.trim() || "Kasa <onboarding@resend.dev>",
        to: to.split(",").map((a) => a.trim()).filter(Boolean),
        reply_to: lead.email,
        subject: `Kasa pilot request: ${oneLine(lead.organisation)}`,
        text: [
          "New pilot request from the Kasa website.",
          "",
          `Full name: ${oneLine(lead.name)}`,
          `Company / organisation: ${oneLine(lead.organisation)}`,
          `Work email: ${lead.email}`,
          `Phone (WhatsApp preferred): ${oneLine(lead.phone)}`,
          `Calls to automate first: ${lead.message || "Not given"}`,
          "",
          "The website told them someone will be in touch within 1 business day. Reply to this email to answer them.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (response.ok) return "sent";
    console.error(`Pilot request ${lead.id} saved, but the email failed: ${response.status} ${(await response.text()).slice(0, 300)}`);
  } catch (error) {
    console.error(`Pilot request ${lead.id} saved, but the email failed:`, error);
  }
  return "failed";
}
