import { useMemo } from "react";

import { usePlays } from "@/hooks/usePlays";
import {
  countDistinctArtists,
  rankArtists,
  rankTracks,
  sumDurationInSeconds,
} from "@/utils/aggregation";
import { Period } from "@/utils/periods";

export function usePeriodSummary(period: Period) {
  const { plays, isLoading } = usePlays(period);

  const summary = useMemo(
    () => ({
      totalDuration: sumDurationInSeconds(plays),
      trackCount: plays.length,
      artistCount: countDistinctArtists(plays),
      topTrack: rankTracks(plays)[0] ?? null,
      topArtist: rankArtists(plays)[0] ?? null,
    }),
    [plays],
  );

  return { ...summary, isLoading };
}
