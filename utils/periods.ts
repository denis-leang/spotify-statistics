import {
  addDays,
  parseDateKey,
  startOfWeek,
  toDateKey,
} from "@/utils/date-utils";

export type Period =
  | { kind: "day"; date: string }
  | { kind: "week"; weekStart: string }
  | { kind: "month"; year: number; month: number }
  | { kind: "year"; year: number }
  | { kind: "lifetime" };

export type ComparablePeriodKey =
  | "today"
  | "this_week"
  | "this_month"
  | "this_year";

export type PeriodKey = ComparablePeriodKey | "all_time";

export const PERIOD_LABELS: Record<
  PeriodKey,
  { current: string; previous: string }
> = {
  today: { current: "Today", previous: "Yesterday" },
  this_week: { current: "This Week", previous: "Last Week" },
  this_month: { current: "This Month", previous: "Last Month" },
  this_year: { current: "This Year", previous: "Last Year" },
  all_time: { current: "All Time", previous: "" },
};

export function getPeriodOptions(keys: PeriodKey[]) {
  return keys.map((key) => ({ key, label: PERIOD_LABELS[key].current }));
}

export function getPeriod(
  key: PeriodKey,
  offset = 0,
  now = new Date(),
): Period {
  switch (key) {
    case "today":
      return { kind: "day", date: toDateKey(addDays(now, offset)) };
    case "this_week":
      return {
        kind: "week",
        weekStart: toDateKey(startOfWeek(addDays(now, 7 * offset))),
      };
    case "this_month": {
      const firstDay = new Date(now.getFullYear(), now.getMonth() + offset, 1);

      return {
        kind: "month",
        year: firstDay.getFullYear(),
        month: firstDay.getMonth() + 1,
      };
    }
    case "this_year":
      return { kind: "year", year: now.getFullYear() + offset };
    case "all_time":
      return { kind: "lifetime" };
  }
}

export function getPeriodRange(
  period: Period,
): { start: Date; end: Date } | null {
  switch (period.kind) {
    case "day": {
      const start = parseDateKey(period.date);

      return { start, end: addDays(start, 1) };
    }
    case "week": {
      const start = parseDateKey(period.weekStart);

      return { start, end: addDays(start, 7) };
    }
    case "month":
      return {
        start: new Date(period.year, period.month - 1, 1),
        end: new Date(period.year, period.month, 1),
      };
    case "year":
      return {
        start: new Date(period.year, 0, 1),
        end: new Date(period.year + 1, 0, 1),
      };
    case "lifetime":
      return null;
  }
}
