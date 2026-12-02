import { useMemo } from "react";

import { usePagination } from "@/hooks/usePagination";
import { usePlays } from "@/hooks/usePlays";
import { formatDateTime } from "@/utils/date-utils";

const LIFETIME = { kind: "lifetime" } as const;

export function useRecentTracks(pageSize = 20) {
  const { plays, isLoading } = usePlays(LIFETIME);
  const { visibleCount, hasMore, loadMore } = usePagination(
    plays.length,
    pageSize,
    plays,
  );

  const recentTracks = useMemo(
    () =>
      plays
        .slice(-visibleCount)
        .reverse()
        .map((play, index) => ({
          id: `${play.timestamp}|${index}`,
          played_at: formatDateTime(play.playedAt),
          track_name: play.track_name,
          artist_name: play.artist_name,
        })),
    [plays, visibleCount],
  );

  return { recentTracks, isLoading, hasMore, loadMore };
}
