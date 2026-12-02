import { Layers } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/styles/utils";

export function ListNotFound() {
  return (
    <div className="flex flex-col items-center pb-12">
      <EmptyState
        icon={Layers}
        title="목록을 찾을 수 없어요"
        description="삭제됐거나 주소가 잘못됐어요."
      />
      {/* Base UI Button은 링크를 그리지 않는다. Link에 버튼 모양만 입힌다 */}
      <Link
        href="/"
        className={cn(buttonVariants({ variant: "secondary" }), "-mt-6")}
      >
        메인으로
      </Link>
    </div>
  );
}
