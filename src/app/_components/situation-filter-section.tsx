"use client";

import { FilterChip, FilterChipGroup } from "@/components/filter-chip";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { TagAxis } from "@/features/tag/types/tag";

const SKELETON_AXIS_COUNT = 4;
const SKELETON_CHIP_WIDTHS = ["w-20", "w-16", "w-24"];

export interface SituationFilterSectionProps {
  axes: TagAxis[];
  selectedTagIds: number[];
  onSelectedTagIdsChange: (selectedTagIds: number[]) => void;
  isPending?: boolean;
}

export function SituationFilterSection({
  axes,
  selectedTagIds,
  onSelectedTagIdsChange,
  isPending = false,
}: SituationFilterSectionProps) {
  const toggleTag = (tagId: number) =>
    onSelectedTagIdsChange(
      selectedTagIds.includes(tagId)
        ? selectedTagIds.filter((id) => id !== tagId)
        : [...selectedTagIds, tagId],
    );

  return (
    <aside
      aria-labelledby="filter-title"
      className="flex min-w-0 grow basis-58 flex-col gap-4"
    >
      <div className="flex min-h-control-lg items-center justify-between gap-2 border-b">
        <h2 id="filter-title" className="text-heading-lg text-fg">
          상황 필터
        </h2>
        {selectedTagIds.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectedTagIdsChange([])}
          >
            선택 해제
          </Button>
        )}
      </div>
      <p className="text-caption text-fg-tertiary">
        여러 개 고를 수 있어요. 같은 축은 하나라도, 다른 축끼리는 모두 맞는
        목록을 보여줘요.
      </p>
      <div className="flex flex-col gap-4">
        {isPending
          ? Array.from({ length: SKELETON_AXIS_COUNT }, (_, index) => (
              <div key={index} className="flex flex-col gap-2">
                <Skeleton className="my-1 h-3 w-12" />
                <div className="flex gap-2">
                  {SKELETON_CHIP_WIDTHS.map((width) => (
                    <Skeleton
                      key={width}
                      className={`h-control-md rounded-full md:h-control-sm ${width}`}
                    />
                  ))}
                </div>
              </div>
            ))
          : axes.map((axis) => (
              <FilterChipGroup key={axis.id} label={axis.name}>
                {axis.tags.map((tag) => (
                  <FilterChip
                    key={tag.id}
                    selected={selectedTagIds.includes(tag.id)}
                    onClick={() => toggleTag(tag.id)}
                  >
                    {tag.name}
                  </FilterChip>
                ))}
              </FilterChipGroup>
            ))}
      </div>
    </aside>
  );
}
