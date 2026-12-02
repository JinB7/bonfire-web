import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ListCardSkeleton() {
  return (
    <Card aria-hidden className="min-w-0 gap-2">
      <div className="relative mt-2">
        <span className="absolute inset-x-4 -top-2 bottom-0 rounded-md border bg-surface-elevated" />
        <span className="absolute inset-x-2 -top-1 bottom-0 rounded-md border border-line-strong bg-surface-overlay" />
        <div className="relative rounded-md bg-surface">
          <Skeleton image />
        </div>
      </div>
      <div className="mt-1 flex gap-1">
        <Skeleton className="h-6 w-12" />
        <Skeleton className="h-6 w-16" />
      </div>
      <div className="mt-1 flex flex-col gap-2">
        <Skeleton className="h-4 w-9/10" />
        <Skeleton className="h-4 w-3/5" />
      </div>
      <div className="mt-1 flex flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
      <Skeleton className="mt-1 h-3 w-20" />
    </Card>
  );
}
