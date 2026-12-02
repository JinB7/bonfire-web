"use client";

import { useQuery } from "@tanstack/react-query";
import { getGameLists } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";

export const useGameLists = () => {
  return useQuery({
    queryKey: gameListKeys.list(),
    queryFn: getGameLists,
    // 재시도하는 동안 빈 섹션이 길게 남지 않도록 실패하면 바로 에러 화면을 보여준다
    retry: false,
  });
};
