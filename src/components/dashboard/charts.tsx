import { formatDay } from "@/lib/format";

export function LanguageBars({ data }: { data: { id: string; name: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((n, d) => n + d.count, 0) || 1;
  return (
    <ul className="mt-5 flex flex-col gap-3">
      {data.map((d) => (
        <li key={d.id} className="group grid grid-cols-[8.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm">
          <span className="truncate">{d.name}</span>
          <span className="h-4">
            <span className="block h-full min-w-px rounded-r bg-leaf group-hover:bg-forest" style={{ width: `${(d.count / max) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums"><strong>{d.count}</strong> <span className="text-muted-foreground">{Math.round((d.count / total) * 100)}%</span></span>
        </li>
      ))}
    </ul>
  );
}

export function DailyColumns({ data }: { data: { date: Date; count: number }[] }) {
  const max = Math.max(4, ...data.map((d) => d.count));
  const label = (d: { date: Date; count: number }) => `${formatDay(d.date)}: ${d.count} ${d.count === 1 ? "conversation" : "conversations"}`;
  return (
    <div className="mt-5">
      <ul className="flex h-44 items-stretch border-b border-input">
        {data.map((d, i) => (
          <li key={i} tabIndex={0} aria-label={label(d)} className="group relative flex min-w-0 flex-1 items-end justify-center px-px focus-visible:outline-offset-0">
            <span aria-hidden className="w-full max-w-6 rounded-t bg-leaf group-hover:bg-forest group-focus:bg-forest" style={{ height: `${(d.count / max) * 100}%` }} />
            <span aria-hidden className={`pointer-events-none absolute top-0 z-10 rounded bg-night px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 group-hover:opacity-100 group-focus:opacity-100 ${i < 4 ? "left-0" : i > 9 ? "right-0" : ""}`}>{label(d)}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{formatDay(data[0].date)}</span><span>{formatDay(data[7].date)}</span><span>Today</span>
      </div>
    </div>
  );
}
