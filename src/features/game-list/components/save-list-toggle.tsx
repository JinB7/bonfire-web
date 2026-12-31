"use client";

import Link from "next/link";
import { useState } from "react";
import { SaveToggle } from "@/components/save-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useSaveGameList } from "@/features/game-list/hooks/use-save-game-list";
import { useMe } from "@/features/member/hooks/use-me";
import { isUnauthorized } from "@/lib/api/utils";

export interface SaveListToggleProps {
  id: number;
  saved: boolean;
  saveCount: number;
}

export function SaveListToggle({ id, saved, saveCount }: SaveListToggleProps) {
  const [loginOpen, setLoginOpen] = useState(false);
  const { data: me } = useMe();
  const { mutate, isPending } = useSaveGameList(id);

  const handlePressedChange = (nextSaved: boolean) => {
    if (isPending) return;
    if (me === null) {
      setLoginOpen(true);
      return;
    }

    mutate(nextSaved, {
      onError: (error) => {
        // 화면을 보는 사이 로그인이 풀린 경우
        if (isUnauthorized(error)) {
          setLoginOpen(true);
          return;
        }
        toast.add({
          type: "error",
          title: nextSaved
            ? "목록을 저장하지 못했어요."
            : "저장을 취소하지 못했어요.",
        });
      },
    });
  };

  return (
    <>
      <SaveToggle
        saved={saved}
        count={saveCount}
        onPressedChange={handlePressedChange}
      />
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>로그인하고 저장해 보세요</DialogTitle>
            <DialogDescription>저장하려면 로그인이 필요해요.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button />}>취소</DialogClose>
            <Link
              href="/login"
              className={buttonVariants({ variant: "primary" })}
            >
              로그인
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
