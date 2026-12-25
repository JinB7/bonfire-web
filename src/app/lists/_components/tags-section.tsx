"use client";

import { FilterChip, FilterChipGroup } from "@/components/filter-chip";
import { MIN_TAGS } from "@/features/game-list/constants/game-list.constants";
import { useTags } from "@/features/tag/hooks/use-tags";
import type { TagAxis } from "@/features/tag/types/tag";

export interface TagsSectionProps {
  selectedTagIds: number[];
  onSelectedTagIdsChange: (selectedTagIds: number[]) => void;
}

export function TagsSection({
  selectedTagIds,
  onSelectedTagIdsChange,
}: TagsSectionProps) {
  const { data: axes = [] } = useTags();

  const toggleTag = (axis: TagAxis, tagId: number) => {
    if (selectedTagIds.includes(tagId)) {
      onSelectedTagIdsChange(selectedTagIds.filter((id) => id !== tagId));
    } else if (axis.maxSelect === 1) {
      // 하나만 고르는 축은 잠그지 않고, 같은 축에서 고른 태그를 빼고 새 태그로 옮긴다
      const axisTagIds = axis.tags.map((tag) => tag.id);
      onSelectedTagIdsChange([
        ...selectedTagIds.filter((id) => !axisTagIds.includes(id)),
        tagId,
      ]);
    } else {
      onSelectedTagIdsChange([...selectedTagIds, tagId]);
    }
  };

  return (
    <section
      aria-labelledby="tags-title"
      className="flex flex-col gap-4 border-t py-12"
    >
      <div className="flex flex-col gap-1">
        <h2 id="tags-title" className="text-heading-lg text-fg">
          이 게임들, 어떤 상황에 추천하나요?
        </h2>
        <p className="text-caption text-fg-tertiary">
          고른 태그로 다른 사람이 이 목록을 찾아요. {MIN_TAGS}개 이상
          골라주세요.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {axes.map((axis) => {
          const isSingle = axis.maxSelect === 1;
          const count = axis.tags.filter((tag) =>
            selectedTagIds.includes(tag.id),
          ).length;
          const isFull = !isSingle && count >= axis.maxSelect;
          return (
            <FilterChipGroup
              key={axis.id}
              label={
                isSingle ? axis.name : `${axis.name} · ${axis.maxSelect}개까지`
              }
              count={isSingle ? undefined : count}
              limit={isSingle ? undefined : axis.maxSelect}
              counterEnd
            >
              {axis.tags.map((tag) => {
                const selected = selectedTagIds.includes(tag.id);
                return (
                  <FilterChip
                    key={tag.id}
                    selected={selected}
                    disabled={isFull && !selected}
                    onClick={() => toggleTag(axis, tag.id)}
                  >
                    {tag.name}
                  </FilterChip>
                );
              })}
            </FilterChipGroup>
          );
        })}
      </div>
    </section>
  );
}
