import { Bookmark } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { ListCard } from "@/features/game-list/components/list-card";
import type { GameListSummary } from "@/features/game-list/types/game-list";
import { cn } from "@/lib/styles/utils";

export interface SavedListsSectionProps {
  lists: GameListSummary[];
}

export function SavedListsSection({ lists }: SavedListsSectionProps) {
  if (lists.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border pb-12">
        <EmptyState
          icon={Bookmark}
          title="마음에 드는 목록을 저장해보세요"
          description="목록 상세에서 저장을 누르면 여기에 모여요."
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

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
      {lists.map((list) => (
        <li key={list.id}>
          <ListCard
            className="h-full"
            title={list.title}
            intro={list.intro}
            tags={list.tagNames}
            games={list.previewGameNames}
            gameCount={list.gameCount}
            saves={list.saveCount}
            imageSrc={list.headerImageUrl ?? undefined}
            href={`/lists/${list.id}`}
          />
        </li>
      ))}
    </ul>
  );
}
