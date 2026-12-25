import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_ROW_COUNT = 3;

// ListForm과 같은 두 칸 배치로 자리만 그린다
export function EditListSkeleton() {
  return (
    <div className="flex flex-wrap items-start gap-12 pb-16">
      <p aria-live="polite" className="sr-only">
        목록을 불러오는 중이에요
      </p>
      <div className="flex min-w-0 grow-999 basis-140 flex-col gap-6 pt-8">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-control-lg w-full rounded-md" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
            <Skeleton key={index} className="h-40 w-full rounded-md" />
          ))}
        </div>
      </div>
      <div className="flex min-w-0 grow basis-80 flex-col gap-4 pt-8">
        <Skeleton className="h-4 w-16" />
        <Skeleton image className="rounded-lg" />
      </div>
    </div>
  );
}
