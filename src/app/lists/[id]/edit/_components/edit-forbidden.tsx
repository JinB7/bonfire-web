import { Lock } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/styles/utils";

export interface EditForbiddenProps {
  id: number;
}

export function EditForbidden({ id }: EditForbiddenProps) {
  return (
    <div className="flex flex-col items-center pb-12">
      <EmptyState
        icon={Lock}
        title="수정할 수 없는 목록이에요"
        description="내가 만든 목록만 수정할 수 있어요."
      />
      <Link
        href={`/lists/${id}`}
        className={cn(buttonVariants({ variant: "secondary" }), "-mt-6")}
      >
        목록 보기
      </Link>
    </div>
  );
}
