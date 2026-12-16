"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "@/features/auth/api/auth.api";
import { memberKeys } from "@/features/member/api/member.keys";

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    // 로그아웃 뒤의 내 정보는 비로그인(null)으로 정해져 있어서 다시 요청하지 않고 바로 바꾼다
    onSuccess: () => queryClient.setQueryData(memberKeys.me(), null),
  });
};
