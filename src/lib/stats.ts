import "server-only";
import { db } from "./db";
import { DAY, dayKey } from "./format";
import { LANGUAGES } from "./languages";

export const PAGE_SIZE = 15;

export async function getDashboard({ liveOnly, language, page }: { liveOnly: boolean; language: string | null; page: number }) {
  const scope = liveOnly ? { isSample: false } : {};
  const filter = { ...scope, ...(language ? { language } : {}) };
  const today = new Date(`${dayKey(new Date())}T00:00:00Z`).getTime();
  const since = new Date(today - 13 * DAY);

  const [total, resolved, handoff, sampleCount, byLanguage, recent, matching, conversations] = await Promise.all([
    db.conversation.count({ where: scope }),
    db.conversation.count({ where: { ...scope, outcome: "resolved" } }),
    db.conversation.count({ where: { ...scope, outcome: "handoff" } }),
    db.conversation.count({ where: { isSample: true } }),
    db.conversation.groupBy({ by: ["language"], where: scope, _count: { _all: true } }),
    db.conversation.findMany({ where: { ...scope, createdAt: { gte: since } }, select: { createdAt: true } }),
    db.conversation.count({ where: filter }),
    db.conversation.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { messages: { where: { role: "customer" }, orderBy: { createdAt: "asc" }, take: 1 }, _count: { select: { messages: true } } },
    }),
  ]);

  const perDay = new Map<string, number>();
  for (const { createdAt } of recent) perDay.set(dayKey(createdAt), (perDay.get(dayKey(createdAt)) ?? 0) + 1);

  return {
    total, resolved, handoff, sampleCount, matching, conversations,
    languages: LANGUAGES.map((l) => ({ id: l.id, name: l.name, count: byLanguage.find((b) => b.language === l.id)?._count._all ?? 0 })).sort((a, b) => b.count - a.count),
    days: Array.from({ length: 14 }, (_, i) => {
      const date = new Date(since.getTime() + i * DAY);
      return { date, count: perDay.get(dayKey(date)) ?? 0 };
    }),
  };
}
