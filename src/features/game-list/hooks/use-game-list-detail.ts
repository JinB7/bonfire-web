"use client";

import { useQuery } from "@tanstack/react-query";
import { getGameListDetail } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";

export const useGameListDetail = (id: number) => {
  return useQuery({
    queryKey: gameListKeys.listDetail(id),
    queryFn: () => getGameListDetail(id),
    retry: false,
  });
};
