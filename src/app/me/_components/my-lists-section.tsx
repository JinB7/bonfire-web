"use client";

import { Layers } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { ListCard } from "@/features/game-list/components/list-card";
import type { GameListSummary } from "@/features/game-list/types/game-list";
import { cn } from "@/lib/styles/utils";

export interface MyListsSectionProps {
  lists: GameListSummary[];
  onDelete: (id: number) => void;
}

export function MyListsSection({ lists, onDelete }: MyListsSectionProps) {
  if (lists.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border pb-12">
        <EmptyState
          icon={Layers}
          title="첫 목록을 만들어보세요"
          description="상황 하나에 맞는 게임 3개만 있으면 만들 수 있어요."
        />
        <Link
          href="/lists/new"
          className={cn(buttonVariants({ variant: "secondary" }), "-mt-6")}
        >
          목록 만들기
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
      {lists.map((list) => (
        <li key={list.id} className="flex flex-col gap-1">
          <ListCard
            className="grow"
            title={list.title}
            intro={list.intro}
            tags={list.tagNames}
            games={list.previewGameNames}
            gameCount={list.gameCount}
            saves={list.saveCount}
            imageSrc={list.headerImageUrl ?? undefined}
            href={`/lists/${list.id}`}
          />
          <div className="flex gap-0.5">
            <Link
              href={`/lists/${list.id}/edit`}
              aria-label={`${list.title} 수정`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              수정
            </Link>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`${list.title} 삭제`}
              aria-haspopup="dialog"
              onClick={() => onDelete(list.id)}
            >
              삭제
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
