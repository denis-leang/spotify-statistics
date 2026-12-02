import { useCallback, useEffect, useState } from "react";

export function usePagination(
  totalCount: number,
  pageSize: number,
  resetKey: unknown,
) {
  const [visibleCount, setVisibleCount] = useState(pageSize);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [resetKey, pageSize]);

  const hasMore = visibleCount < totalCount;

  const loadMore = useCallback(() => {
    setVisibleCount((count) => count + pageSize);
  }, [pageSize]);

  return { visibleCount, hasMore, loadMore };
}
