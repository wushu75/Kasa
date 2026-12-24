import { z } from "zod";
import { db } from "@/lib/db";
import { allow, tooMany } from "@/lib/rate-limit";

const Body = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  organisation: z.string().trim().min(2, "Enter your organisation.").max(120),
  email: z.email("Enter a valid email address.").max(200),
  phone: z.string().trim().max(30).optional(),
  useCase: z.enum(["momo", "bank", "telco", "other"]),
  message: z.string().trim().max(1500).optional(),
});

export async function POST(request: Request) {
  if (!allow(request, "pilot", 5)) return tooMany();
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message, field: parsed.error.issues[0].path[0] }, { status: 400 });
  await db.pilotRequest.create({ data: parsed.data });
  return Response.json({ ok: true }, { status: 201 });
}
