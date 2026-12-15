"use client";

import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/features/member/api/member.api";
import { memberKeys } from "@/features/member/api/member.keys";
import { ApiError } from "@/lib/api/types";

// 비로그인(401)은 실패가 아니라 null로 돌려준다
export const useMe = () => {
  return useQuery({
    queryKey: memberKeys.me(),
    queryFn: async () => {
      try {
        return await getMe();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    // 실패(404, 네트워크 오류)하면 다시 요청하지 않고 바로 "로그인" 링크를 보여준다
    retry: false,
    // 로그인은 페이지 전체 이동이라 돌아오면 새로 요청된다. 그 사이에는 다시 요청하지 않는다
    staleTime: Infinity,
  });
};
