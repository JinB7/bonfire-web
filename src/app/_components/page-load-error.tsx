import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";

export interface PageLoadErrorProps {
  onRetry: () => void;
}

export function PageLoadError({ onRetry }: PageLoadErrorProps) {
  return (
    <div
      role="alert"
      className="flex w-full max-w-120 flex-col items-center pb-12"
    >
      <EmptyState
        icon={CircleAlert}
        title="화면을 불러오지 못했어요"
        description="잠시 문제가 생겼어요. 다시 시도해 주세요."
      />
      <div className="-mt-6 flex flex-wrap justify-center gap-2">
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          메인으로
        </Link>
      </div>
    </div>
  );
}
