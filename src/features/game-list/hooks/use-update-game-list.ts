"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateGameList } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";
import type { UpdateGameListRequest } from "@/features/game-list/types/game-list";

export const useUpdateGameList = (id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: UpdateGameListRequest) => updateGameList(id, body),
    // 돌려준 Promise가 끝나야 mutate의 onSuccess가 불린다. 상세를 다시 받은 뒤에 이동할 수 있다
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: gameListKeys.listDetail(id),
        }),
        queryClient.invalidateQueries({ queryKey: gameListKeys.list() }),
      ]),
  });
};
