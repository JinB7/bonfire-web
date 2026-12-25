import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export interface ListLoadErrorProps {
  onRetry: () => void;
}

export function ListLoadError({ onRetry }: ListLoadErrorProps) {
  return (
    <div className="flex flex-col items-center pb-12">
      <EmptyState
        icon={CircleAlert}
        title="목록을 불러오지 못했어요"
        description="잠시 후 다시 시도해 주세요."
      />
      <Button variant="secondary" className="-mt-6" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}
