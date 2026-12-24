import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { sampleCalls } from "../src/lib/samples";

/** Sample calls for the dashboard. Every one is flagged isSample and can be re-created safely. */
const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./kasa.db" }) });

async function main() {
  await db.conversation.deleteMany({ where: { isSample: true } });
  const calls = sampleCalls();
  for (const { messages, ...call } of calls) {
    await db.conversation.create({ data: { ...call, isSample: true, messages: { create: messages } } });
  }
  console.log(`Added ${calls.length} sample calls.`);
}

main().finally(() => db.$disconnect());
