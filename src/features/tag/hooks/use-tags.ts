"use client";

import { useQuery } from "@tanstack/react-query";
import { getTags } from "@/features/tag/api/tag.api";
import { tagKeys } from "@/features/tag/api/tag.keys";

export const useTags = () => {
  return useQuery({
    queryKey: tagKeys.list(),
    queryFn: getTags,
  });
};
