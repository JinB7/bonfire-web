import { UserRound } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/styles/utils";

export function MyPageLoginRequired() {
  return (
    <div className="flex flex-col items-center pb-12">
      <EmptyState
        icon={UserRound}
        title="로그인이 필요해요"
        description="마이페이지를 보려면 로그인해 주세요."
      />
      <Link
        href="/login"
        className={cn(buttonVariants({ variant: "secondary" }), "-mt-6")}
      >
        로그인
      </Link>
    </div>
  );
}
