"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ListForm } from "@/app/lists/_components/list-form";
import { toast } from "@/components/ui/toast";
import { useCreateGameList } from "@/features/game-list/hooks/use-create-game-list";
import type { CreateGameListRequest } from "@/features/game-list/types/game-list";

export function NewListForm() {
  const router = useRouter();
  // 다른 화면으로 가도 폼 상태가 남으므로, 등록하면 key를 바꿔 빈 폼으로 되돌린다
  const [formKey, setFormKey] = useState(0);
  const { mutate, isPending } = useCreateGameList();

  const submit = (body: CreateGameListRequest) =>
    mutate(body, {
      onSuccess: () => {
        toast.add({ title: "목록을 등록했어요." });
        setFormKey((key) => key + 1);
        router.replace("/");
      },
      onError: () =>
        toast.add({ type: "error", title: "목록을 등록하지 못했어요." }),
    });

  return (
    <ListForm
      key={formKey}
      label="목록 등록"
      checksTitle="등록하려면"
      submitLabel="등록"
      isPending={isPending}
      onSubmit={submit}
    />
  );
}
