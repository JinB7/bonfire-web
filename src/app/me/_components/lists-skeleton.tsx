import { ListCardSkeleton } from "@/features/game-list/components/list-card-skeleton";

const SKELETON_CARD_COUNT = 6;

export function ListsSkeleton() {
  return (
    <>
      <p aria-live="polite" className="sr-only">
        목록을 불러오는 중이에요
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <ListCardSkeleton key={index} />
        ))}
      </div>
    </>
  );
}
