import { useMemo } from "react";

import { usePlays } from "@/hooks/usePlays";
import { Play } from "@/types/music";
import {
  getDayOfYearIndex,
  getDaysInYear,
  getMondayBasedWeekday,
  toDateKey,
} from "@/utils/date-utils";

const HOURS_PER_DAY = 24;
const DAYS_PER_WEEK = 7;
const LIFETIME = { kind: "lifetime" } as const;

const averageInSeconds = (totalMilliseconds: number, count: number) =>
  count > 0 ? Math.round(totalMilliseconds / 1000 / count) : 0;

function computeYearTrends(plays: Play[], year: number) {
  const dayCount = getDaysInYear(year);
  const playsPerDay = new Array<number>(dayCount).fill(0);
  const durationPerDayHour = new Array<number>(dayCount * HOURS_PER_DAY).fill(
    0,
  );

  for (const play of plays) {
    const dayIndex = getDayOfYearIndex(play.playedAt);

    playsPerDay[dayIndex] += 1;
    durationPerDayHour[dayIndex * HOURS_PER_DAY + play.playedAt.getHours()] +=
      play.duration;
  }

  const hourTotals = new Array<number>(HOURS_PER_DAY).fill(0);
  const hourActiveDays = new Array<number>(HOURS_PER_DAY).fill(0);
  const weekdayTotals = new Array<number>(DAYS_PER_WEEK).fill(0);
  const weekdayActiveDays = new Array<number>(DAYS_PER_WEEK).fill(0);
  const calendar: { day: string; value: number }[] = [];

  for (let dayIndex = 0; dayIndex < dayCount; dayIndex++) {
    if (playsPerDay[dayIndex] === 0) continue;

    const date = new Date(year, 0, dayIndex + 1);
    const weekday = getMondayBasedWeekday(date);
    let dayTotal = 0;

    for (let hour = 0; hour < HOURS_PER_DAY; hour++) {
      const duration = durationPerDayHour[dayIndex * HOURS_PER_DAY + hour];

      dayTotal += duration;
      if (duration > 0) {
        hourTotals[hour] += duration;
        hourActiveDays[hour] += 1;
      }
    }

    weekdayTotals[weekday] += dayTotal;
    weekdayActiveDays[weekday] += 1;
    calendar.push({ day: toDateKey(date), value: playsPerDay[dayIndex] });
  }

  return {
    hourlyAverage: hourTotals.map((total, hour) =>
      averageInSeconds(total, hourActiveDays[hour]),
    ),
    weekdayAverage: weekdayTotals.map((total, weekday) =>
      averageInSeconds(total, weekdayActiveDays[weekday]),
    ),
    calendar,
  };
}

export function useYearTrends(year: number) {
  const { plays, isLoading } = usePlays({ kind: "year", year });
  const trends = useMemo(() => computeYearTrends(plays, year), [plays, year]);

  return { ...trends, isLoading };
}

export function useListeningYears() {
  const { plays } = usePlays(LIFETIME);

  return useMemo(() => {
    const currentYear = new Date().getFullYear();
    const firstYear = plays[0]?.playedAt.getFullYear() ?? currentYear;

    return Array.from(
      { length: currentYear - firstYear + 1 },
      (_, index) => currentYear - index,
    );
  }, [plays]);
}
