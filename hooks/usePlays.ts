import { useQuery } from "@tanstack/react-query";

import { getPlaysInPeriod } from "@/services/plays";
import { Play } from "@/types/music";
import { Period } from "@/utils/periods";

const NO_PLAYS: Play[] = [];

export function usePlays(period: Period, enabled = true) {
  const {
    data = NO_PLAYS,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["plays", period],
    queryFn: () => getPlaysInPeriod(period),
    enabled,
  });

  return { plays: data, isLoading, isError };
}
