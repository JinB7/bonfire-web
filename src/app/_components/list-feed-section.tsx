"use client";

import { CircleAlert, Layers } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ListCard } from "@/features/game-list/components/list-card";
import { ListCardSkeleton } from "@/features/game-list/components/list-card-skeleton";
import { useGameLists } from "@/features/game-list/hooks/use-game-lists";
import type { TagAxis } from "@/features/tag/types/tag";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/styles/utils";

const SKELETON_CARD_COUNT = 6;

interface ListFeedSectionProps {
  axes: TagAxis[];
  selectedTagIds: number[];
}

export function ListFeedSection({
  axes,
  selectedTagIds,
}: ListFeedSectionProps) {
  const {
    data,
    isPending,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGameLists(selectedTagIds);
  const { ref: listEndRef, inView: isListEndInView } = useInView();

  // 다음 페이지가 실패하면 '다시 시도'를 누를 때까지 자동으로 다시 요청하지 않는다
  useEffect(() => {
    if (
      isListEndInView &&
      hasNextPage &&
      !isFetchingNextPage &&
      !isFetchNextPageError
    ) {
      fetchNextPage();
    }
  }, [
    isListEndInView,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  const lists = data?.pages.flatMap((page) => page.items);
  const tags = axes.flatMap((axis) => axis.tags);
  const selectedTagNames = selectedTagIds.map(
    (id) => tags.find((tag) => tag.id === id)?.name,
  );
  const listLabel =
    selectedTagNames.length > 0
      ? `${selectedTagNames.join(" · ")}에 맞는 목록`
      : "전체 목록";

  return (
    <section
      aria-label="게임 목록"
      className="flex min-w-0 grow-999 basis-140 flex-col gap-4"
    >
      {isPending ? (
        <>
          <div className="flex min-h-control-lg items-center border-b">
            <p aria-live="polite" className="sr-only">
              목록을 불러오는 중이에요
            </p>
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
            {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
              <ListCardSkeleton key={index} />
            ))}
          </div>
        </>
      ) : !lists ? (
        <div role="alert" className="flex flex-col items-center pb-12">
          <EmptyState
            icon={CircleAlert}
            title="목록을 불러오지 못했어요"
            description="잠시 후 다시 시도해 주세요."
          />
          <Button
            variant="secondary"
            className="-mt-6"
            onClick={() => refetch()}
          >
            다시 시도
          </Button>
        </div>
      ) : (
        <>
          <div className="flex min-h-control-lg items-center border-b">
            <p aria-live="polite" className="text-caption text-fg-tertiary">
              {listLabel}
            </p>
          </div>
          {lists.length > 0 ? (
            <>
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
                {isFetchingNextPage &&
                  Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
                    <li key={`skeleton-${index}`} aria-hidden>
                      <ListCardSkeleton />
                    </li>
                  ))}
              </ul>
              {isFetchNextPageError && !isFetchingNextPage && (
                <div className="flex justify-center">
                  <Button variant="secondary" onClick={() => fetchNextPage()}>
                    다시 시도
                  </Button>
                </div>
              )}
              <div ref={listEndRef} />
            </>
          ) : (
            <div className="flex flex-col items-center rounded-lg border pb-12">
              <EmptyState
                icon={Layers}
                title="이 상황의 목록이 아직 없어요"
                description="다른 상황을 고르거나, 이 상황에 맞는 목록을 직접 만들어보세요."
              />
              <Link
                href="/lists/new"
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  "-mt-6",
                )}
              >
                목록 만들기
              </Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}
