import { useMemo } from "react";

import { usePagination } from "@/hooks/usePagination";
import { usePlays } from "@/hooks/usePlays";
import { Play } from "@/types/music";
import { rankAlbums, rankArtists, rankTracks } from "@/utils/aggregation";
import { Period } from "@/utils/periods";

const DEFAULT_PAGE_SIZE = 20;

function useRanking<T>(
  period: Period,
  rank: (plays: Play[]) => T[],
  pageSize: number,
) {
  const { plays, isLoading } = usePlays(period);
  const ranked = useMemo(() => rank(plays), [plays, rank]);
  const { visibleCount, hasMore, loadMore } = usePagination(
    ranked.length,
    pageSize,
    ranked,
  );

  return {
    items: ranked.slice(0, visibleCount),
    isLoading,
    hasMore,
    loadMore,
  };
}

export function useTopTracks(period: Period, pageSize = DEFAULT_PAGE_SIZE) {
  return useRanking(period, rankTracks, pageSize);
}

export function useTopAlbums(period: Period, pageSize = DEFAULT_PAGE_SIZE) {
  return useRanking(period, rankAlbums, pageSize);
}

export function useTopArtists(period: Period, pageSize = DEFAULT_PAGE_SIZE) {
  return useRanking(period, rankArtists, pageSize);
}
