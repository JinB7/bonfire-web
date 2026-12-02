import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_ROW_COUNT = 3;

// ListInfoSection, ListGamesSection과 같은 간격으로 자리만 그린다
export function ListDetailSkeleton() {
  return (
    <>
      <p aria-live="polite" className="sr-only">
        목록을 불러오는 중이에요
      </p>
      <div className="flex flex-col gap-4 border-b pb-8">
        <div className="flex gap-1">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-12" />
        </div>
        <Skeleton className="h-6 w-17/20 md:h-8" />
        <Skeleton className="h-4 w-19/20" />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-3 w-30" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-control-lg w-22 rounded-md md:h-control-md" />
            <Skeleton className="h-control-lg w-20 rounded-md md:h-control-md" />
          </div>
        </div>
      </div>
      <div className="pt-8">
        {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 py-6 not-first:border-t md:flex-row md:items-start"
          >
            <Skeleton image className="shrink-0 rounded-sm md:w-[184px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
