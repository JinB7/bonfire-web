"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { AddedGameRow } from "@/app/lists/new/_components/added-game-row";
import { EmptyState } from "@/components/empty-state";
import {
  GameSearch,
  type GameSearchResult,
} from "@/features/game-list/components/game-search";
import {
  MAX_GAMES,
  MIN_GAMES,
} from "@/features/game-list/constants/game-list.constants";
import { useAutocompleteGames } from "@/features/game-list/hooks/use-autocomplete-games";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

export interface AddedGame {
  appId: number;
  name: string;
  comment: string;
}

export interface GamesSectionProps {
  addedGames: AddedGame[];
  /** 대표 게임의 appId. 없으면 null */
  featuredAppId: number | null;
  onAddedGamesChange: (addedGames: AddedGame[]) => void;
  onFeaturedAppIdChange: (featuredAppId: number | null) => void;
}

export function GamesSection({
  addedGames,
  featuredAppId,
  onAddedGamesChange,
  onFeaturedAppIdChange,
}: GamesSectionProps) {
  const [query, setQuery] = useState("");
  const trimmedQuery = query.trim();
  // 비우면 기다리지 않고 빈 검색어로 바꿔, 곧바로 다시 입력해도 비우기 전 검색어가 이어지지 않게 한다
  const keyword = useDebouncedValue(trimmedQuery, trimmedQuery ? 300 : 0);
  const { data, isError } = useAutocompleteGames(keyword);
  const isFull = addedGames.length >= MAX_GAMES;

  // 결과는 입력창의 순간값이 아니라 반영된 검색어에 대한 것이다. 검색어가 비었으면(입력창을 비우면 곧바로 반영) 결과가 없다
  const results = keyword
    ? data?.map((game) => ({
        id: String(game.appId),
        name: game.nameKo ?? game.name,
        added: addedGames.some((added) => added.appId === game.appId),
      }))
    : undefined;

  const addGame = (game: GameSearchResult) => {
    onAddedGamesChange([
      ...addedGames,
      { appId: Number(game.id), name: game.name, comment: "" },
    ]);
    setQuery("");
  };

  const changeComment = (appId: number, comment: string) =>
    onAddedGamesChange(
      addedGames.map((game) =>
        game.appId === appId ? { ...game, comment } : game,
      ),
    );

  const toggleFeatured = (appId: number) =>
    onFeaturedAppIdChange(featuredAppId === appId ? null : appId);

  const removeGame = (appId: number) => {
    onAddedGamesChange(addedGames.filter((game) => game.appId !== appId));
    // 대표를 빼면 대표가 없는 상태로 둔다. 남겨 두면 같은 게임을 다시 담았을 때 대표로 돌아온다
    if (featuredAppId === appId) onFeaturedAppIdChange(null);
  };

  return (
    <section
      aria-labelledby="games-title"
      className="flex flex-col gap-6 pt-8 pb-12"
    >
      <h2 id="games-title" className="text-heading-lg text-fg">
        게임 담기
      </h2>
      <GameSearch
        query={query}
        onQueryChange={setQuery}
        results={results}
        onSelect={addGame}
        helper={
          isFull
            ? `${MAX_GAMES}개를 모두 담았어요.`
            : `${MIN_GAMES}개 이상, 최대 ${MAX_GAMES}개까지 담을 수 있어요.`
        }
        error={
          isError ? "검색하지 못했어요. 잠시 후 다시 입력해 주세요." : undefined
        }
        disabled={isFull}
      />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="text-label-md text-fg">
            담은 게임{" "}
            <span className={isFull ? "text-fg" : "text-fg-tertiary"}>
              {addedGames.length}/{MAX_GAMES}
            </span>
          </h3>
          {isFull && (
            <p className="text-caption text-fg-tertiary">
              하나를 빼면(X) 검색창이 다시 열려요.
            </p>
          )}
        </div>
        {addedGames.length === 0 ? (
          <div className="rounded-md border border-dashed border-line-strong">
            <EmptyState
              icon={Search}
              title="아직 담은 게임이 없어요"
              description={`위에서 게임 이름을 검색해 ${MIN_GAMES}개 이상 담아주세요.`}
            />
          </div>
        ) : (
          <ol className="flex flex-col gap-2">
            {addedGames.map((game) => (
              <li key={game.appId}>
                <AddedGameRow
                  appId={game.appId}
                  name={game.name}
                  featured={game.appId === featuredAppId}
                  comment={game.comment}
                  onCommentChange={(comment) =>
                    changeComment(game.appId, comment)
                  }
                  onToggleFeatured={() => toggleFeatured(game.appId)}
                  onRemove={() => removeGame(game.appId)}
                />
              </li>
            ))}
          </ol>
        )}
        <p className="text-caption text-fg-tertiary">
          이름 아래 설명은 담는 순간 스팀에서 받아와 그대로 보여줘요(고칠 수
          없어요). 별을 고르지 않으면 맨 위 게임의 이미지가 메인 카드에 쓰여요.
        </p>
      </div>
    </section>
  );
}
