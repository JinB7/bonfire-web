import { Search } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/styles/utils";

export function PageNotFound() {
  return (
    <div className="flex w-full max-w-120 flex-col items-center pb-12">
      <EmptyState
        icon={Search}
        title="페이지를 찾을 수 없어요"
        description="주소가 잘못됐거나 지금은 없는 페이지예요."
      />
      <Link
        href="/"
        className={cn(buttonVariants({ variant: "secondary" }), "-mt-6")}
      >
        메인으로
      </Link>
    </div>
  );
}
