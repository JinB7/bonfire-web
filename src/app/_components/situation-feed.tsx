"use client";

import { useState } from "react";
import { ListFeedSection } from "@/app/_components/list-feed-section";
import { SituationFilterSection } from "@/app/_components/situation-filter-section";
import { useTags } from "@/features/tag/hooks/use-tags";

export function SituationFeed() {
  const { data: axes = [], isPending: isTagsPending } = useTags();
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);

  return (
    <>
      <SituationFilterSection
        axes={axes}
        selectedTagIds={selectedTagIds}
        onSelectedTagIdsChange={setSelectedTagIds}
        isPending={isTagsPending}
      />
      <ListFeedSection axes={axes} selectedTagIds={selectedTagIds} />
    </>
  );
}
