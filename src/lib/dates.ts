// Turns the dates in src/config/site.ts into the words shown on the pages, always in Manila time.
const TIME_ZONE = "Asia/Manila";
const DAY_MS = 86_400_000;

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...options }).format(date);

export const startOf = (day: string) => new Date(`${day}T00:00:00+08:00`);
export const endOf = (day: string) => new Date(`${day}T23:59:59+08:00`);

/** "May 13" */
export const monthDay = (date: Date) => format(date, { month: "long", day: "numeric" });

/** "May 9, 2026 @ 11:59 PM" */
export const deadlineLabel = (date: Date) =>
  `${format(date, { dateStyle: "long" })} @ ${format(date, { hour: "numeric", minute: "2-digit" })}`;

export interface EventDay {
  weekday: string;
  day: string;
  month: string;
  /** True when there are days off right before this one. */
  afterBreak: boolean;
}

export function describeDays(days: readonly string[]): EventDay[] {
  return days.map((day, i) => {
    const date = startOf(day);
    const previous = days[i - 1];
    return {
      weekday: format(date, { weekday: "short" }),
      day: format(date, { day: "numeric" }),
      month: format(date, { month: "short" }),
      afterBreak: previous !== undefined && date.getTime() - startOf(previous).getTime() > DAY_MS,
    };
  });
}

/** "May 13-15 & 18-19, 2026", or "May 30-31 & June 1, 2026" across months. */
export function rangeLabel(days: readonly string[]): string {
  const runs: { month: string; first: string; last: string }[] = [];
  describeDays(days).forEach(({ day, afterBreak }, i) => {
    const month = format(startOf(days[i]!), { month: "long" });
    const run = runs.at(-1);
    if (run && !afterBreak && run.month === month) run.last = day;
    else runs.push({ month, first: day, last: day });
  });
  const parts = runs.map(({ month, first, last }, i) => {
    const span = first === last ? first : `${first}-${last}`;
    return runs[i - 1]?.month === month ? span : `${month} ${span}`;
  });
  return `${parts.join(" & ")}, ${days[0]!.slice(0, 4)}`;
}
