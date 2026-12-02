export const gameListKeys = {
  all: ["gameLists"] as const,
  list: () => [...gameListKeys.all, "list"] as const,
  autocompleteGames: (keyword: string) =>
    [...gameListKeys.all, "autocompleteGames", keyword] as const,
  gameDetail: (appId: number | undefined) =>
    [...gameListKeys.all, "gameDetail", appId] as const,
};
