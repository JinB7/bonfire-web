"use client";

import { useState } from "react";
import { ListLoadError } from "@/app/lists/_components/list-load-error";
import { ListsSkeleton } from "@/app/me/_components/lists-skeleton";
import { MyListsSection } from "@/app/me/_components/my-lists-section";
import { MyPageLoginRequired } from "@/app/me/_components/my-page-login-required";
import { SavedListsSection } from "@/app/me/_components/saved-lists-section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeleteListDialog } from "@/features/game-list/components/delete-list-dialog";
import { useMyGameLists } from "@/features/game-list/hooks/use-my-game-lists";
import { useSavedGameLists } from "@/features/game-list/hooks/use-saved-game-lists";
import { useMe } from "@/features/member/hooks/use-me";
import { isUnauthorized } from "@/lib/api/utils";

const formatTabLabel = (name: string, count: number | undefined) =>
  count === undefined ? name : `${name} ${count}`;

export function MyPage() {
  const meQuery = useMe();
  const isMember = Boolean(meQuery.data);
  const myListsQuery = useMyGameLists(isMember);
  const savedListsQuery = useSavedGameLists(isMember);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    open: boolean;
  } | null>(null);

  const handleDeleteOpenChange = (open: boolean) =>
    setDeleteTarget((current) =>
      current && current.id === deleteTarget?.id
        ? { ...current, open }
        : current,
    );

  if (
    meQuery.data === null ||
    // 화면을 보는 사이 로그인이 풀린 경우
    isUnauthorized(myListsQuery.error) ||
    isUnauthorized(savedListsQuery.error)
  ) {
    return <MyPageLoginRequired />;
  }
  if (meQuery.isLoadingError) {
    return <ListLoadError onRetry={() => meQuery.refetch()} />;
  }

  return (
    <>
      <Tabs defaultValue="mine" className="flex flex-col gap-6 pb-16">
        <TabsList aria-label="내 목록과 저장한 목록">
          <TabsTrigger value="mine">
            {formatTabLabel("내 목록", myListsQuery.data?.length)}
          </TabsTrigger>
          <TabsTrigger value="saved">
            {formatTabLabel("저장한 목록", savedListsQuery.data?.length)}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="mine">
          {myListsQuery.isPending && <ListsSkeleton />}
          {myListsQuery.isLoadingError && (
            <ListLoadError onRetry={() => myListsQuery.refetch()} />
          )}
          {myListsQuery.data && (
            <MyListsSection
              lists={myListsQuery.data}
              onDelete={(id) => setDeleteTarget({ id, open: true })}
            />
          )}
        </TabsContent>
        <TabsContent value="saved">
          {savedListsQuery.isPending && <ListsSkeleton />}
          {savedListsQuery.isLoadingError && (
            <ListLoadError onRetry={() => savedListsQuery.refetch()} />
          )}
          {savedListsQuery.data && (
            <SavedListsSection lists={savedListsQuery.data} />
          )}
        </TabsContent>
      </Tabs>

      {deleteTarget && (
        <DeleteListDialog
          id={deleteTarget.id}
          open={deleteTarget.open}
          onOpenChange={handleDeleteOpenChange}
          onDeleted={() => {}}
        />
      )}
    </>
  );
}
