"use client";

import { useQuery } from "@tanstack/react-query";
import { getTags } from "@/features/tag/api/tag.api";
import { tagKeys } from "@/features/tag/api/tag.keys";

export const useTags = () => {
  return useQuery({
    queryKey: tagKeys.list(),
    queryFn: getTags,
    // 태그는 거의 바뀌지 않으니 한 번 받으면 다시 요청하지 않는다
    staleTime: Infinity,
  });
};
