import { apiRequest } from "@/lib/api/client";
import type {
  CreateGameListRequest,
  GameDetail,
  GameListDetail,
  GameListSummary,
  GameSummary,
} from "@/features/game-list/types/game-list";

export const getGameLists = () =>
  apiRequest<GameListSummary[]>({ url: "/curation-lists" });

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
