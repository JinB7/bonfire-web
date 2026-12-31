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
        (list) =>
          list && {
            ...list,
            saved,
            saveCount: list.saveCount + (saved ? 1 : -1),
          },
      );
      queryClient.invalidateQueries({ queryKey: gameListKeys.list() });
    },
  });
};
