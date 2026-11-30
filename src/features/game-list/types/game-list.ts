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
