"use client";

import { useMutation } from "@tanstack/react-query";
import { createGameList } from "@/features/game-list/api/game-list.api";

export const useCreateGameList = () => {
  return useMutation({
    mutationFn: createGameList,
  });
};
