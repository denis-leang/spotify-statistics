import { useMemo } from "react";

import { usePlays } from "@/hooks/usePlays";
import { Play } from "@/types/music";
import { getDaysInMonth, getMondayBasedWeekday } from "@/utils/date-utils";
import { Period } from "@/utils/periods";

interface Buckets {
  count: number;
  getIndex: (date: Date) => number;
}

function getBuckets(period: Period): Buckets {
  switch (period.kind) {
    case "day":
      return { count: 24, getIndex: (date) => date.getHours() };
    case "week":
      return { count: 7, getIndex: getMondayBasedWeekday };
    case "month":
      return {
        count: getDaysInMonth(period.year, period.month),
        getIndex: (date) => date.getDate() - 1,
      };
    case "year":
    case "lifetime":
      return { count: 12, getIndex: (date) => date.getMonth() };
  }
}

function sumDurationPerBucket(
  plays: Play[],
  { count, getIndex }: Buckets,
): number[] {
  const totals = new Array<number>(count).fill(0);

  for (const play of plays) {
    totals[getIndex(play.playedAt)] += play.duration;
  }

  return totals.map((milliseconds) => Math.floor(milliseconds / 1000));
}

export function useListeningBreakdown(period: Period) {
  const { plays, isLoading } = usePlays(period);

  const breakdown = useMemo(
    () => sumDurationPerBucket(plays, getBuckets(period)),
    [plays, period],
  );

  return { breakdown, isLoading };
}
