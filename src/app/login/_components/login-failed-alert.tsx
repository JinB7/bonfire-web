"use client";

import { CircleAlert } from "lucide-react";
import { useSearchParams } from "next/navigation";

/** 카카오에서 취소했거나 로그인에 실패하고 돌아오면(?error=login_failed) 보여주는 고정 문구 */
export function LoginFailedAlert() {
  const searchParams = useSearchParams();

  if (searchParams.get("error") !== "login_failed") return null;

  return (
    <p
      role="alert"
      className="flex items-center gap-1 text-caption text-danger"
    >
      <CircleAlert className="size-icon-sm shrink-0" strokeWidth={1.75} />
      로그인에 실패했어요. 다시 시도해 주세요
    </p>
  );
}
