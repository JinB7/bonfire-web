"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";

/** 로그인 화면에서는 지금 있는 곳이라 숨긴다 */
export function HeaderLoginButton() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
      로그인
    </Link>
  );
}
