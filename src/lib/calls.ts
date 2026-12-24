import "server-only";
import { db } from "./db";

export const getCall = (id: string) => db.conversation.findUnique({ where: { id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
