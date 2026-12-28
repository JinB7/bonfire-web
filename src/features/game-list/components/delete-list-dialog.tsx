"use client";

import { Button } from "@/components/ui/button";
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
import { useDeleteGameList } from "@/features/game-list/hooks/use-delete-game-list";
import { ApiError } from "@/lib/api/types";

const getDeleteErrorMessage = (error: Error) => {
  const status = error instanceof ApiError ? error.status : null;
  if (status === 403) return "삭제 권한이 없어요.";
  if (status === 401) return "로그인이 필요해요. 다시 로그인해 주세요.";
  return "목록을 삭제하지 못했어요.";
};

export interface DeleteListDialogProps {
  id: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 삭제했거나 이미 지워진 목록일 때 불린다. 어디로 갈지는 쓰는 화면이 정한다 */
  onDeleted: () => void;
}

export function DeleteListDialog({
  id,
  open,
  onOpenChange,
  onDeleted,
}: DeleteListDialogProps) {
  const { mutate, isPending } = useDeleteGameList(id);

  const finishDelete = (message: string) => {
    // 다른 화면으로 가도 이 화면의 상태가 남으므로 직접 닫는다
    onOpenChange(false);
    toast.add({ title: message });
    onDeleted();
  };

  const handleDelete = () =>
    mutate(undefined, {
      onSuccess: () => finishDelete("목록을 삭제했어요."),
      onError: (error) => {
        // 다른 탭이나 기기에서 이미 지운 경우
        if (error instanceof ApiError && error.status === 404) {
          finishDelete("이미 삭제된 목록이에요.");
          return;
        }
        toast.add({ type: "error", title: getDeleteErrorMessage(error) });
      },
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>목록을 삭제할까요?</DialogTitle>
          <DialogDescription>삭제한 목록은 되돌릴 수 없어요.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>취소</DialogClose>
          <Button variant="danger" disabled={isPending} onClick={handleDelete}>
            삭제
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
