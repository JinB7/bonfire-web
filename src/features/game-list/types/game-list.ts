export interface GameSummary {
  appId: number;
  name: string;
  nameKo: string | null;
}

export interface GameDetail {
  appId: number;
  shortDescription: string | null;
  headerImageUrl: string | null;
}

export interface CreateGameListRequest {
  title: string;
  intro: string;
  tagIds: number[];
  games: { appId: number; comment: string; sortOrder: number }[];
}

/** GET /curation-lists 응답 항목 */
export interface GameListSummary {
  id: number;
  title: string;
  intro: string;
  gameCount: number;
  headerImageUrl: string | null;
  previewGameNames: string[];
  tagNames: string[];
}
