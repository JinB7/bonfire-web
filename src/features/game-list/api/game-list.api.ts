import { apiRequest } from "@/lib/api/client";
import type {
  CreateGameListRequest,
  GameDetail,
  GameListDetail,
  GameListPage,
  GameListSummary,
  GameSummary,
  UpdateGameListRequest,
} from "@/features/game-list/types/game-list";

// tagIds는 쉼표로 이어 보낸다. axios 기본 배열 직렬화(tagIds[]=1)는 서버가 받지 못한다
export const getGameLists = (tagIds: number[], cursorId?: number) =>
  apiRequest<GameListPage>({
    url: "/curation-lists",
    params: {
      cursorId,
      tagIds: tagIds.length > 0 ? tagIds.join(",") : undefined,
    },
  });

export const getMyGameLists = () =>
  apiRequest<GameListSummary[]>({ url: "/curation-lists/me" });

export const getSavedGameLists = () =>
  apiRequest<GameListSummary[]>({ url: "/curation-lists/me/saved" });

export const getGameListDetail = (id: number) =>
  apiRequest<GameListDetail>({ url: `/curation-lists/${id}` });

export const getAutocompleteGames = (keyword: string) =>
  apiRequest<GameSummary[]>({
    url: "/games/autocomplete",
    params: { keyword },
  });

export const getGameDetail = (appId: number) =>
  apiRequest<GameDetail>({ url: `/games/${appId}/detail` });

export const createGameList = (body: CreateGameListRequest) =>
  apiRequest<void>({ url: "/curation-lists", method: "POST", data: body });

export const updateGameList = (id: number, body: UpdateGameListRequest) =>
  apiRequest<void>({
    url: `/curation-lists/${id}`,
    method: "PUT",
    data: body,
  });

export const deleteGameList = (id: number) =>
  apiRequest<void>({ url: `/curation-lists/${id}`, method: "DELETE" });

export const saveGameList = (id: number) =>
  apiRequest<void>({ url: `/curation-lists/${id}/save`, method: "POST" });

export const unsaveGameList = (id: number) =>
  apiRequest<void>({ url: `/curation-lists/${id}/save`, method: "DELETE" });
