export const gameListKeys = {
  all: ["gameLists"] as const,
  list: () => [...gameListKeys.all, "list"] as const,
  // list() 아래에 두어 list()로 무효화하면 태그 조합별 목록이 모두 무효화된다
  listByTags: (tagIds: number[]) => [...gameListKeys.list(), tagIds] as const,
  // 마이페이지 목록도 list() 아래에 두어 만들기·수정·삭제 뒤에 함께 무효화된다
  myLists: () => [...gameListKeys.list(), "mine"] as const,
  savedLists: () => [...gameListKeys.list(), "saved"] as const,
  listDetail: (id: number) => [...gameListKeys.all, "listDetail", id] as const,
  autocompleteGames: (keyword: string) =>
    [...gameListKeys.all, "autocompleteGames", keyword] as const,
  gameDetail: (appId: number | undefined) =>
    [...gameListKeys.all, "gameDetail", appId] as const,
};
