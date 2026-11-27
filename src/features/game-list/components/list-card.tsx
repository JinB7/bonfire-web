"use client";

import { Layers } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GameImage } from "@/features/game-list/components/game-image";
import { cn } from "@/lib/styles/utils";

export interface ListCardProps {
  title: ReactNode;
  /** 한 줄 소개. voice quote로 최대 2줄 */
  intro?: ReactNode;
  /** 상황 태그 이름. 앞의 3개까지 보여준다 */
  tags?: string[];
  /** 게임 이름. 앞의 두 개만 쓰고 나머지는 "외 N개" */
  games?: string[];
  /** 담긴 게임 수. 없으면 games의 길이 */
  gameCount?: number;
  author?: { name: string; src?: string };
  saves?: number;
  /** 대표 이미지. 없으면 이미지 자리 면을 보여준다 */
  imageSrc?: string;
  imageAlt?: string;
  /** 주면 카드 전체를 링크로 그린다 */
  href?: string;
  className?: string;
}

function formatCount(count: number) {
  return count.toLocaleString("ko-KR");
}

/** "A, B 외 N개" */
function formatGames(games: string[], total: number) {
  const shown = games.slice(0, 2).join(", ");
  return total > 2 ? `${shown} 외 ${formatCount(total - 2)}개` : shown;
}

export function ListCard({
  title,
  intro,
  tags = [],
  games = [],
  gameCount = games.length,
  author,
  saves = 0,
  imageSrc,
  imageAlt,
  href,
  className,
}: ListCardProps) {
  const gamesText = formatGames(games, gameCount);

  // 카드 gap-2(8px)에 태그 줄과 작성자 줄만 mt-1을 더해 12px로 띄운다.
  // 태그가 없으면 제목이 이미지 묶음에서 8px 떨어진다.
  const content = (
    <>
      {/* 판 두 장이 이미지 위로 튀어나오는 만큼(8px) 위를 더 띄운다 */}
      <div className="relative mt-2">
        <span
          aria-hidden
          className="absolute inset-x-4 -top-2 bottom-0 rounded-md border bg-surface-elevated"
        />
        <span
          aria-hidden
          className="absolute inset-x-2 -top-1 bottom-0 rounded-md border border-line-strong bg-surface-overlay"
        />
        <GameImage src={imageSrc} alt={imageAlt}>
          <Badge variant="image" className="absolute right-2 bottom-2">
            <Layers strokeWidth={1.75} />
            게임 {formatCount(gameCount)}개
          </Badge>
        </GameImage>
      </div>
      <CardHeader>
        {tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        )}
        <CardTitle>
          <h3 className="line-clamp-2">{title}</h3>
        </CardTitle>
        {intro && (
          <p className="line-clamp-2 border-l-2 border-line-voice pl-3 text-quote-sm text-fg">
            {intro}
          </p>
        )}
        {gamesText && (
          <CardDescription className="truncate">{gamesText}</CardDescription>
        )}
      </CardHeader>
      <CardFooter className="mt-1 gap-2">
        {/* 추후 구현 */}
        {/* {author && (
          <Avatar size="sm" aria-hidden>
            <AvatarImage src={author.src} alt="" />
            <AvatarFallback>{Array.from(author.name)[0]}</AvatarFallback>
          </Avatar>
        )} */}
        <span className="text-caption text-fg-tertiary">
          {author && `${author.name} · `}저장 {formatCount(saves)}
        </span>
      </CardFooter>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "block min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          className,
        )}
      >
        <Card className="h-full gap-2 transition-colors duration-fast ease-out hover:border-line-strong hover:bg-surface-overlay motion-reduce:transition-none">
          {content}
        </Card>
      </Link>
    );
  }

  return <Card className={cn("min-w-0 gap-2", className)}>{content}</Card>;
}
