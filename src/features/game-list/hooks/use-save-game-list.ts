"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  saveGameList,
  unsaveGameList,
} from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";
import type { GameListDetail } from "@/features/game-list/types/game-list";

// mutate(true)면 저장, mutate(false)면 저장 취소
export const useSaveGameList = (id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (saved: boolean) =>
      saved ? saveGameList(id) : unsaveGameList(id),

    onSuccess: (_, saved) => {
      queryClient.setQueryData<GameListDetail>(
        gameListKeys.listDetail(id),
        (list) => list && { ...list, saved },
      );
      // Promise를 돌려주면 목록을 다시 받을 때까지 저장이 끝나지 않은 상태로 남는다. 기다리지 않는다
      queryClient.invalidateQueries({ queryKey: gameListKeys.savedLists() });
    },
  });
};
