"use client";

import { useState, type SubmitEvent } from "react";
import {
  GamesSection,
  type AddedGame,
} from "@/app/lists/_components/games-section";
import { InfoSection } from "@/app/lists/_components/info-section";
import { PreviewSection } from "@/app/lists/_components/preview-section";
import { TagsSection } from "@/app/lists/_components/tags-section";
import {
  INTRO_MAX_LENGTH,
  MAX_GAMES,
  MIN_GAMES,
  MIN_TAGS,
} from "@/features/game-list/constants/game-list.constants";
import type { CreateGameListRequest } from "@/features/game-list/types/game-list";

export interface ListFormValues {
  addedGames: AddedGame[];
  /** 대표 게임의 appId. 없으면 null */
  featuredAppId: number | null;
  selectedTagIds: number[];
  title: string;
  intro: string;
}

export interface ListFormProps {
  /** 폼의 접근성 이름 */
  label: string;
  /** 제출 조건 체크리스트의 제목 */
  checksTitle: string;
  submitLabel: string;
  /** 처음 그릴 때 한 번만 반영된다. 없으면 빈 폼 */
  initialValues?: ListFormValues;
  /** 요청을 보내는 중. 제출 버튼을 끈다 */
  isPending: boolean;
  onSubmit: (body: CreateGameListRequest) => void;
}

export function ListForm({
  label,
  checksTitle,
  submitLabel,
  initialValues,
  isPending,
  onSubmit,
}: ListFormProps) {
  const [addedGames, setAddedGames] = useState<AddedGame[]>(
    initialValues?.addedGames ?? [],
  );
  const [featuredAppId, setFeaturedAppId] = useState<number | null>(
    initialValues?.featuredAppId ?? null,
  );
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(
    initialValues?.selectedTagIds ?? [],
  );
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [intro, setIntro] = useState(initialValues?.intro ?? "");

  const checks = [
    {
      label: `게임 ${MIN_GAMES}개 이상 담기 (${addedGames.length}/${MAX_GAMES})`,
      done: addedGames.length >= MIN_GAMES,
    },
    {
      label: `상황 태그 ${MIN_TAGS}개 이상 고르기`,
      done: selectedTagIds.length >= MIN_TAGS,
    },
    { label: "제목 쓰기", done: title.trim() !== "" },
    {
      label: "한 줄 소개 쓰기",
      done: intro.trim() !== "" && intro.length <= INTRO_MAX_LENGTH,
    },
  ];
  const canSubmit = checks.every((check) => check.done);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || isPending) return;

    const orderedGames = [
      ...addedGames.filter((game) => game.appId === featuredAppId),
      ...addedGames.filter((game) => game.appId !== featuredAppId),
    ];
    onSubmit({
      title,
      intro,
      tagIds: selectedTagIds,
      games: orderedGames.map(({ appId, comment }, index) => ({
        appId,
        comment,
        sortOrder: index + 1,
      })),
    });
  };

  return (
    <form
      aria-label={label}
      onSubmit={submit}
      className="flex flex-wrap items-start gap-12 pb-16"
    >
      <div className="flex min-w-0 grow-999 basis-140 flex-col">
        <GamesSection
          addedGames={addedGames}
          featuredAppId={featuredAppId}
          onAddedGamesChange={setAddedGames}
          onFeaturedAppIdChange={setFeaturedAppId}
        />
        <TagsSection
          selectedTagIds={selectedTagIds}
          onSelectedTagIdsChange={setSelectedTagIds}
        />
        <InfoSection
          title={title}
          intro={intro}
          onTitleChange={setTitle}
          onIntroChange={setIntro}
        />
      </div>

      <PreviewSection
        addedGames={addedGames}
        featuredAppId={featuredAppId}
        selectedTagIds={selectedTagIds}
        title={title}
        intro={intro}
        checksTitle={checksTitle}
        checks={checks}
        submitLabel={submitLabel}
        canSubmit={canSubmit && !isPending}
      />
    </form>
  );
}
