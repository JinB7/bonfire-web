"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createGameList } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";

export const useCreateGameList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGameList,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: gameListKeys.list() }),
  });
};
