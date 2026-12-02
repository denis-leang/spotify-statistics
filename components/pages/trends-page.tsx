"use client";

import { useMemo, useState } from "react";

import PeriodDropdown from "../dropdowns/period-dropdown";
import { TrendsAverageCard } from "../cards/trends-average-card";
import { TrendsCalendarCard } from "../cards/trends-calendar-card";

import { PageShell } from "./page-shell";

import { useListeningYears, useYearTrends } from "@/hooks/useYearTrends";
import {
  HOUR_TICKS,
  toHourlyPoints,
  toWeekdayPoints,
  WEEKDAY_LABELS,
} from "@/utils/chart-data-processing";

export default function TrendsPageComponent() {
  const years = useListeningYears();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const { hourlyAverage, weekdayAverage, calendar, isLoading } =
    useYearTrends(year);

  const yearOptions = useMemo(
    () => years.map((value) => ({ key: String(value), label: String(value) })),
    [years],
  );

  return (
    <PageShell
      actions={
        <PeriodDropdown
          items={yearOptions}
          selectedKey={String(year)}
          onSelectionChange={(key) => setYear(Number(key))}
        />
      }
      title="Listening Trends"
    >
      <div className="flex flex-col gap-4 p-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <TrendsAverageCard
            chartType="horizontal"
            data={toHourlyPoints(hourlyAverage)}
            isLoading={isLoading}
            title="Average Listening Time per Hour"
            xAxisLabel="Hour"
            xTicks={HOUR_TICKS}
            yAxisLabel="Duration"
            yAxisLabelOffset={-95}
          />
          <TrendsAverageCard
            chartType="vertical"
            data={toWeekdayPoints(weekdayAverage)}
            isLoading={isLoading}
            title="Average Listening Time per Day"
            xAxisLabel="Duration"
            yAxisLabel="Day"
            yAxisLabelOffset={0}
            yTicks={WEEKDAY_LABELS}
          />
        </div>

        <TrendsCalendarCard
          data={calendar}
          isLoading={isLoading}
          title="Activity Calendar"
          year={year}
        />
      </div>
    </PageShell>
  );
}
