"use client";

import { format } from "date-fns";
import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconButton } from "@/components/icon-button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteListDialog } from "@/features/game-list/components/delete-list-dialog";
import { SaveListToggle } from "@/features/game-list/components/save-list-toggle";
import { useMe } from "@/features/member/hooks/use-me";

const DUMMY_LIST = {
  authorName: "지우",
  createdAt: "2026.11.30",
};

export interface ListInfoSectionProps {
  id: number;
  tags: string[];
  title: string;
  intro: string;
  /** 작성자. null이면 "비회원"으로 표시하고 아바타와 ⋯ 메뉴를 숨긴다 */
  memberId: number | null;
  createdAt: string;
  saved: boolean;
  saveCount: number;
}

export function ListInfoSection({
  id,
  tags,
  title,
  intro,
  memberId,
  createdAt,
  saved,
  saveCount,
}: ListInfoSectionProps) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: me } = useMe();
  const isGuest = memberId === null;
  // 내 정보가 오기 전이나 비로그인이면 undefined라 비회원 목록(null)과도 같지 않다
  const isAuthor = me?.id === memberId;

  return (
    <header className="flex flex-col gap-4 border-b pb-8">
      <div className="flex flex-wrap gap-1">
        {tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
      <h1 className="text-title-md text-fg md:text-title-lg">{title}</h1>
      <p className="border-l-2 border-line-voice pl-3 text-quote-lg text-fg">
        {intro}
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex items-center gap-2 text-caption text-fg-tertiary">
          {!isGuest && (
            <Avatar size="sm" aria-hidden>
              <AvatarFallback>
                {Array.from(DUMMY_LIST.authorName)[0]}
              </AvatarFallback>
            </Avatar>
          )}
          <span>
            {isGuest ? "비회원" : DUMMY_LIST.authorName} ·{" "}
            {format(createdAt, "yyyy.MM.dd")}
          </span>
        </p>
        <div className="flex items-center gap-2">
          <SaveListToggle id={id} saved={saved} saveCount={saveCount} />
          <Button variant="secondary">링크 복사</Button>
          {isAuthor && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<IconButton icon={Ellipsis} label="더보기" />}
              />
              <DropdownMenuContent
                align="end"
                aria-label="목록 관리"
                className="w-40"
              >
                <DropdownMenuGroup>
                  {/* 다른 화면으로 가도 이 화면의 상태가 남으므로 누르면 메뉴를 닫는다 */}
                  <DropdownMenuLinkItem
                    closeOnClick
                    render={<Link href={`/lists/${id}/edit`} />}
                  >
                    수정
                  </DropdownMenuLinkItem>
                  <DropdownMenuItem
                    variant="danger"
                    onClick={() => setDeleteOpen(true)}
                  >
                    삭제
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <DeleteListDialog
            id={id}
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            onDeleted={() => router.replace("/")}
          />
        </div>
      </div>
    </header>
  );
}
