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

/** PUT /curation-lists/:id 본문. 등록과 같다 */
export type UpdateGameListRequest = CreateGameListRequest;

/** GET /curation-lists, /curation-lists/me, /curation-lists/me/saved 응답 항목 */
export interface GameListSummary {
  id: number;
  title: string;
  intro: string;
  gameCount: number;
  headerImageUrl: string | null;
  previewGameNames: string[];
  tagNames: string[];
  saveCount: number;
}

/** GET /curation-lists 응답 (커서 기반 한 페이지) */
export interface GameListPage {
  items: GameListSummary[];
  nextCursor: number | null;
  hasNext: boolean;
}

/** GET /curation-lists/:id 응답 */
export interface GameListDetail {
  id: number;
  title: string;
  intro: string;
  tagIds: number[];
  tagNames: string[];
  memberId: number | null;
  createdAt: string;
  // 내가 저장한 목록인지. 비로그인이면 false
  saved: boolean;
  saveCount: number;
  games: {
    appId: number;
    name: string;
    comment: string | null;
    headerImageUrl: string | null;
    shortDescription: string | null;
  }[];
}
