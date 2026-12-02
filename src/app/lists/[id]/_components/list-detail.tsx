"use client";

import { ListDetailSkeleton } from "@/app/lists/[id]/_components/list-detail-skeleton";
import { ListGamesSection } from "@/app/lists/[id]/_components/list-games-section";
import { ListInfoSection } from "@/app/lists/[id]/_components/list-info-section";
import { ListNotFound } from "@/app/lists/[id]/_components/list-not-found";
import { useGameListDetail } from "@/features/game-list/hooks/use-game-list-detail";

export interface ListDetailProps {
  id: number;
}

export function ListDetail({ id }: ListDetailProps) {
  const { data: list, isPending } = useGameListDetail(id);

  if (isPending) return <ListDetailSkeleton />;
  if (!list) return <ListNotFound />;

  return (
    <>
      <ListInfoSection
        tags={list.tagNames}
        title={list.title}
        intro={list.intro}
        userId={list.userId}
        createdAt={list.createdAt}
      />
      <ListGamesSection games={list.games} />
    </>
  );
}
