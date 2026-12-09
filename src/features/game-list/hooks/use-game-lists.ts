"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getGameLists } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";

export const useGameLists = (tagIds: number[]) => {
  return useInfiniteQuery({
    queryKey: gameListKeys.listByTags(tagIds),
    queryFn: ({ pageParam }) => getGameLists(tagIds, pageParam),
    // 첫 페이지는 cursorId 없이 요청한다
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? lastPage.nextCursor : undefined,
    // 목록은 자주 바뀌지 않는다. 뒤로 올 때마다 불러온 페이지를 전부 다시 받지 않도록 1분 동안 저장본을 쓴다
    staleTime: 60_000,
    retry: false,
  });
};
