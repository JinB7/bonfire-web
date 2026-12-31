"use client";

import { ListDetailSkeleton } from "@/app/lists/[id]/_components/list-detail-skeleton";
import { ListGamesSection } from "@/app/lists/[id]/_components/list-games-section";
import { ListInfoSection } from "@/app/lists/[id]/_components/list-info-section";
import { ListLoadError } from "@/app/lists/_components/list-load-error";
import { ListNotFound } from "@/app/lists/_components/list-not-found";
import { useGameListDetail } from "@/features/game-list/hooks/use-game-list-detail";
import { ApiError } from "@/lib/api/types";

export interface ListDetailProps {
  id: number;
}

export function ListDetail({ id }: ListDetailProps) {
  const {
    data: list,
    isPending,
    isError,
    error,
    refetch,
  } = useGameListDetail(id);

  if (isPending) return <ListDetailSkeleton />;
  if (isError) {
    return error instanceof ApiError &&
      (error.status === 404 || error.status === 400) ? (
      <ListNotFound />
    ) : (
      <ListLoadError onRetry={() => refetch()} />
    );
  }

  return (
    <>
      <ListInfoSection
        id={id}
        tags={list.tagNames}
        title={list.title}
        intro={list.intro}
        memberId={list.memberId}
        createdAt={list.createdAt}
        saved={list.saved}
        saveCount={list.saveCount}
      />
      <ListGamesSection games={list.games} />
    </>
  );
}
