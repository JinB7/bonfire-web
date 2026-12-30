"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { useMe } from "@/features/member/hooks/use-me";

/** 로그인 화면에서는 지금 있는 곳이라 숨긴다 */
export function HeaderAccount() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, isPending } = useMe();
  const { mutate: logout } = useLogout();

  // 성공하면 useMe가 null이 되어 이 자리가 '로그인' 링크로 바뀌고, 어느 화면에 있든 메인으로 간다.
  // 뒤로 가기로 로그아웃 전 화면에 돌아오지 않도록 replace로 간다. 실패하면 이동하지 않는다
  const handleLogout = () =>
    logout(undefined, {
      onSuccess: () => router.replace("/"),
      onError: () =>
        toast.add({
          type: "error",
          title: "로그아웃하지 못했어요. 다시 시도해 주세요.",
        }),
    });

  if (pathname === "/login") return null;
  // 로그인 여부를 모르는 동안에는 둘 다 보여주지 않는다
  if (isPending) return null;

  if (me) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="계정 메뉴"
              className="rounded-full data-popup-open:bg-surface-selected"
            />
          }
        >
          {/* 프로필 사진이 아직 없어서 사람 아이콘으로 대신한다 */}
          <Avatar role="img" aria-label="내 계정">
            <AvatarFallback>
              <UserRound className="size-icon-sm" strokeWidth={1.75} />
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" aria-label="계정" className="w-40">
          <DropdownMenuGroup>
            {/* 헤더는 이동해도 남아 있으므로 누르면 메뉴를 닫는다 */}
            <DropdownMenuLinkItem closeOnClick render={<Link href="/me" />}>
              마이페이지
            </DropdownMenuLinkItem>
            <DropdownMenuItem onClick={handleLogout}>로그아웃</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
      로그인
    </Link>
  );
}
