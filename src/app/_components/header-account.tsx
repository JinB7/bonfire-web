"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { useMe } from "@/features/member/hooks/use-me";

/** 로그인 화면에서는 지금 있는 곳이라 숨긴다 */
export function HeaderAccount() {
  const pathname = usePathname();
  const { data: me, isPending } = useMe();

  if (pathname === "/login") return null;
  // 로그인 여부를 모르는 동안에는 둘 다 보여주지 않는다
  if (isPending) return null;

  if (me) {
    // 프로필 사진이 아직 없어서 사람 아이콘으로 대신한다
    return (
      <Avatar role="img" aria-label="내 계정">
        <AvatarFallback>
          <UserRound className="size-icon-sm" strokeWidth={1.75} />
        </AvatarFallback>
      </Avatar>
    );
  }

  return (
    <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
      로그인
    </Link>
  );
}
