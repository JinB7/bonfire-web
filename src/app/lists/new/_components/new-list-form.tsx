"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import {
  GamesSection,
  type AddedGame,
} from "@/app/lists/new/_components/games-section";
import { InfoSection } from "@/app/lists/new/_components/info-section";
import { PreviewSection } from "@/app/lists/new/_components/preview-section";
import { TagsSection } from "@/app/lists/new/_components/tags-section";
import { toast } from "@/components/ui/toast";
import {
  INTRO_MAX_LENGTH,
  MAX_GAMES,
  MIN_GAMES,
  MIN_TAGS,
} from "@/features/game-list/constants/game-list.constants";
import { useCreateGameList } from "@/features/game-list/hooks/use-create-game-list";

export function NewListForm() {
  const router = useRouter();
  const [addedGames, setAddedGames] = useState<AddedGame[]>([]);
  const [featuredAppId, setFeaturedAppId] = useState<number | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const { mutate, isPending } = useCreateGameList();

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
    mutate(
      {
        title,
        intro,
        tagIds: selectedTagIds,
        games: orderedGames.map(({ appId, comment }, index) => ({
          appId,
          comment,
          sortOrder: index + 1,
        })),
      },
      {
        onSuccess: () => {
          toast.add({ title: "목록을 등록했어요." });
          setAddedGames([]);
          setFeaturedAppId(null);
          setSelectedTagIds([]);
          setTitle("");
          setIntro("");
          router.replace("/");
        },
        onError: () =>
          toast.add({ type: "error", title: "목록을 등록하지 못했어요." }),
      },
    );
  };

  return (
    <form
      aria-label="목록 등록"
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
        checks={checks}
        canSubmit={canSubmit && !isPending}
      />
    </form>
  );
}
