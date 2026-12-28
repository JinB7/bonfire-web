"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteGameList } from "@/features/game-list/api/game-list.api";
import { gameListKeys } from "@/features/game-list/api/game-list.keys";
import { ApiError } from "@/lib/api/types";

export const useDeleteGameList = (id: number) => {
  const queryClient = useQueryClient();

  // 삭제한 목록의 상세는 다시 받으면 404라 무효화하지 않는다
  const invalidateLists = () =>
    queryClient.invalidateQueries({ queryKey: gameListKeys.list() });

  return useMutation({
    mutationFn: () => deleteGameList(id),
    onSuccess: invalidateLists,
    // 404는 이미 지워진 목록이라 홈 목록에서도 빠져야 한다
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) {
        return invalidateLists();
      }
    },
  });
};
