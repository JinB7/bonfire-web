"use client";

import { Check, Circle } from "lucide-react";
import type { AddedGame } from "@/app/lists/_components/games-section";
import { Button } from "@/components/ui/button";
import { ListCard } from "@/features/game-list/components/list-card";
import { useGameDetail } from "@/features/game-list/hooks/use-game-detail";
import { useTags } from "@/features/tag/hooks/use-tags";
import { cn } from "@/lib/styles/utils";

export interface PreviewSectionProps {
  addedGames: AddedGame[];
  /** 대표 게임의 appId. 없으면 null */
  featuredAppId: number | null;
  selectedTagIds: number[];
  title: string;
  intro: string;
  /** 제출 조건 체크리스트의 제목 */
  checksTitle: string;
  /** 제출 조건 체크리스트 */
  checks: { label: string; done: boolean }[];
  submitLabel: string;
  /** false면 제출 버튼을 끈다 */
  canSubmit: boolean;
}

export function PreviewSection({
  addedGames,
  featuredAppId,
  selectedTagIds,
  title,
  intro,
  checksTitle,
  checks,
  submitLabel,
  canSubmit,
}: PreviewSectionProps) {
  const { data: axes = [] } = useTags();
  const featuredGame = addedGames.find((game) => game.appId === featuredAppId);
  // 대표를 고르지 않으면 맨 위 게임의 이미지를 쓴다
  const imageGame = featuredGame ?? addedGames.at(0);
  const { data: imageDetail } = useGameDetail(imageGame?.appId);
  // 고른 순서가 아니라 축 순서, 그 안의 태그 순서로 보여준다
  const tags = axes
    .flatMap((axis) => axis.tags)
    .filter((tag) => selectedTagIds.includes(tag.id))
    .map((tag) => tag.name);
  const imageLabel = featuredGame
    ? `${featuredGame.name} (★)`
    : imageGame
      ? `${imageGame.name} (맨 위 게임)`
      : "없음";

  return (
    <aside
      aria-labelledby="preview-title"
      className="flex min-w-0 grow basis-80 flex-col gap-4 pt-8 lg:sticky lg:top-20"
    >
      <div className="flex flex-col gap-1">
        <h2 id="preview-title" className="text-label-md text-fg">
          미리보기
        </h2>
        <p className="text-caption text-fg-tertiary">
          메인에서 이렇게 보여요 · 대표 이미지 {imageLabel}
        </p>
      </div>
      {/* 로그인이 아직 없어 작성자는 고정 값으로 그린다 */}
      <ListCard
        title={title.trim() ? title : "목록 제목"}
        intro={intro || undefined}
        tags={tags}
        games={addedGames.slice(0, 2).map((game) => game.name)}
        gameCount={addedGames.length}
        author={{ name: "지우" }}
        imageSrc={imageDetail?.headerImageUrl ?? undefined}
        imageAlt={imageGame?.name}
      />
      <div className="flex flex-col gap-2 rounded-lg border p-4">
        <h3 className="text-caption text-fg-tertiary">{checksTitle}</h3>
        <ul className="flex flex-col gap-2">
          {checks.map((check) => (
            <li
              key={check.label}
              className={cn(
                "flex items-center gap-2 text-body-sm",
                check.done ? "text-fg-secondary" : "text-fg-tertiary",
              )}
            >
              {check.done ? (
                <Check className="size-icon-sm shrink-0" strokeWidth={1.75} />
              ) : (
                <Circle className="size-icon-sm shrink-0" strokeWidth={1.75} />
              )}
              <span>{check.label}</span>
              <span className="sr-only">{check.done ? "완료" : "남음"}</span>
            </li>
          ))}
        </ul>
      </div>
      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={!canSubmit}
      >
        {submitLabel}
      </Button>
    </aside>
  );
}
