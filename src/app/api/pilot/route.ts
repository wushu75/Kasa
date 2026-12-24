import { z } from "zod";
import { db } from "@/lib/db";
import { notifyPilotRequest } from "@/lib/notify";
import { allow, tooMany } from "@/lib/rate-limit";

const Body = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  organisation: z.string().trim().min(2, "Enter your company or organisation.").max(120),
  email: z.email("Enter a valid work email address.").max(200),
  phone: z.string().trim().max(30).regex(/^\+?[\d\s().-]+$/, "Enter a valid phone number.").refine((p) => p.replace(/\D/g, "").length >= 9, "Enter a valid phone number."),
  message: z.string().trim().max(500).optional(),
});

export async function POST(request: Request) {
  if (!allow(request, "pilot", 5)) return tooMany();
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message, field: parsed.error.issues[0].path[0] }, { status: 400 });
  const { id } = await db.pilotRequest.create({ data: parsed.data });
  await notifyPilotRequest({ id, ...parsed.data });
  return Response.json({ ok: true }, { status: 201 });
}
