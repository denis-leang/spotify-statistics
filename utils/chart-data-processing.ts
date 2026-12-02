import { Period } from "@/utils/periods";

export interface ChartPoint {
  label: string;
  duration: number;
}

export const WEEKDAY_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const HOUR_TICKS = ["0:00", "6:00", "12:00", "18:00", "23:00"];

const toPoints = (values: number[], getLabel: (index: number) => string) =>
  values.map((duration, index) => ({ label: getLabel(index), duration }));

export function toHourlyPoints(values: number[]): ChartPoint[] {
  return toPoints(values, (hour) => `${hour}:00`);
}

export function toWeekdayPoints(values: number[]): ChartPoint[] {
  return toPoints(values, (weekday) => WEEKDAY_LABELS[weekday]);
}

function generateDayOfMonthTicks(dayCount: number): string[] {
  const ticks: string[] = [];

  for (let day = 1; day < dayCount; day += 5) {
    ticks.push(String(day));
  }
  ticks.push(String(dayCount));

  return ticks;
}

export function getBreakdownChart(period: Period, values: number[]) {
  switch (period.kind) {
    case "day":
      return {
        data: toHourlyPoints(values),
        xTicks: HOUR_TICKS,
        xAxisLabel: "Hour",
      };
    case "week":
      return {
        data: toWeekdayPoints(values),
        xTicks: WEEKDAY_LABELS,
        xAxisLabel: "Day",
      };
    case "month":
      return {
        data: toPoints(values, (index) => String(index + 1)),
        xTicks: generateDayOfMonthTicks(values.length),
        xAxisLabel: "Day",
      };
    case "year":
    case "lifetime":
      return {
        data: toPoints(values, (month) => MONTH_LABELS[month]),
        xTicks: MONTH_LABELS,
        xAxisLabel: "Month",
      };
  }
}
