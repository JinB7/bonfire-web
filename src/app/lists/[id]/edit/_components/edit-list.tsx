"use client";

import { useRouter } from "next/navigation";
import { EditForbidden } from "@/app/lists/[id]/edit/_components/edit-forbidden";
import { EditListSkeleton } from "@/app/lists/[id]/edit/_components/edit-list-skeleton";
import { EditLoginRequired } from "@/app/lists/[id]/edit/_components/edit-login-required";
import { ListForm } from "@/app/lists/_components/list-form";
import { ListLoadError } from "@/app/lists/_components/list-load-error";
import { ListNotFound } from "@/app/lists/_components/list-not-found";
import { toast } from "@/components/ui/toast";
import { useGameListDetail } from "@/features/game-list/hooks/use-game-list-detail";
import { useUpdateGameList } from "@/features/game-list/hooks/use-update-game-list";
import type { UpdateGameListRequest } from "@/features/game-list/types/game-list";
import { useMe } from "@/features/member/hooks/use-me";
import { ApiError } from "@/lib/api/types";

const getUpdateErrorMessage = (error: Error) => {
  const status = error instanceof ApiError ? error.status : null;
  if (status === 403) return "수정 권한이 없어요.";
  if (status === 401) return "로그인이 필요해요. 다시 로그인해 주세요.";
  return "목록을 수정하지 못했어요.";
};

export interface EditListProps {
  id: number;
}

export function EditList({ id }: EditListProps) {
  const router = useRouter();
  const meQuery = useMe();
  const listQuery = useGameListDetail(id);
  const { mutate, isPending } = useUpdateGameList(id);

  const retry = () => {
    if (meQuery.isLoadingError) meQuery.refetch();
    if (listQuery.isLoadingError) listQuery.refetch();
  };

  const submit = (body: UpdateGameListRequest) =>
    mutate(body, {
      onSuccess: () => {
        toast.add({ title: "목록을 수정했어요." });
        router.replace(`/lists/${id}`);
      },
      onError: (error) =>
        toast.add({ type: "error", title: getUpdateErrorMessage(error) }),
    });

  if (meQuery.isPending || listQuery.isPending) return <EditListSkeleton />;
  // isError는 이미 불러온 뒤의 재조회 실패에도 true라, 고치던 폼이 사라진다. 처음 불러오기 실패만 본다
  if (
    listQuery.isLoadingError &&
    listQuery.error instanceof ApiError &&
    (listQuery.error.status === 404 || listQuery.error.status === 400)
  ) {
    return <ListNotFound />;
  }
  if (listQuery.isLoadingError || meQuery.isLoadingError) {
    return <ListLoadError onRetry={retry} />;
  }

  const me = meQuery.data;
  const list = listQuery.data;

  if (me === null) return <EditLoginRequired />;
  if (me.id !== list.memberId) return <EditForbidden id={id} />;

  return (
    <ListForm
      label="목록 수정"
      checksTitle="수정하려면"
      submitLabel="수정 완료"
      initialValues={{
        addedGames: list.games.map(({ appId, name, comment }) => ({
          appId,
          name,
          comment: comment ?? "",
        })),
        featuredAppId: list.games.at(0)?.appId ?? null,
        selectedTagIds: list.tagIds,
        title: list.title,
        intro: list.intro ?? "",
      }}
      isPending={isPending}
      onSubmit={submit}
    />
  );
}
