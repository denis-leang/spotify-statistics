"use client";

import { useMemo, useState } from "react";

import PeriodDropdown from "../dropdowns/period-dropdown";
import { RecordTable } from "../tables/record-table";

import { PageShell } from "./page-shell";

import {
  getPeriod,
  getPeriodOptions,
  Period,
  PeriodKey,
} from "@/utils/periods";
import { secondsToString } from "@/utils/time-processing";

const PERIOD_OPTIONS = getPeriodOptions([
  "today",
  "this_week",
  "this_month",
  "this_year",
  "all_time",
]);

interface RankedItem {
  rank: number;
  total_duration: number;
}

interface Ranking<T extends RankedItem> {
  items: T[];
  isLoading: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

interface RankingPageProps<T extends RankedItem> {
  title: string;
  tableTitle: string;
  columns: { key: string; label: string }[];
  useRanking: (period: Period) => Ranking<T>;
}

export function RankingPage<T extends RankedItem>({
  title,
  tableTitle,
  columns,
  useRanking,
}: RankingPageProps<T>) {
  const [periodKey, setPeriodKey] = useState<PeriodKey>("today");
  const period = useMemo(() => getPeriod(periodKey), [periodKey]);
  const { items, isLoading, hasMore, loadMore } = useRanking(period);

  const rows = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        id: item.rank,
        total_duration: secondsToString(item.total_duration),
      })),
    [items],
  );

  return (
    <PageShell
      actions={
        <PeriodDropdown
          items={PERIOD_OPTIONS}
          selectedKey={periodKey}
          onSelectionChange={(key) => setPeriodKey(key as PeriodKey)}
        />
      }
      title={title}
    >
      <div className="h-[70vh] md:h-full">
        <RecordTable
          columns={[
            { key: "rank", label: "Rank" },
            ...columns,
            { key: "total_duration", label: "Total Duration" },
          ]}
          data={rows}
          hasMore={hasMore}
          isLoading={isLoading}
          title={tableTitle}
          onLoadMore={loadMore}
        />
      </div>
    </PageShell>
  );
}
