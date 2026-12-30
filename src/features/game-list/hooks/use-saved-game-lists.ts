"use client";

import { useQuery } from "@tanstack/react-query";
import { getSavedGameLists } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";

// 로그인이 필요한 요청이라 회원인 것을 확인한 뒤에 enabled를 켠다
export const useSavedGameLists = (enabled: boolean) => {
  return useQuery({
    queryKey: gameListKeys.savedLists(),
    queryFn: getSavedGameLists,
    enabled,
    retry: false,
  });
};
