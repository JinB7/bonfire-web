import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListCard } from "@/features/game-list/components/list-card";
import { cn } from "@/lib/styles/utils";

// 아직 폼 상태를 연결하지 않아 아무것도 입력하지 않은 처음 화면의 값으로 그린다
const checks = [
  { label: "게임 3개 이상 담기 (0/5)", done: false },
  { label: "상황 태그 1개 이상 고르기", done: false },
  { label: "제목 쓰기", done: false },
  { label: "한 줄 소개 쓰기", done: false },
];

export function PreviewSection() {
  return (
    <aside
      aria-labelledby="preview-title"
      className="flex min-w-0 grow basis-80 flex-col gap-4 pt-8 lg:sticky lg:top-20"
    >
      <div className="flex flex-col gap-1">
        <h2 id="preview-title" className="text-label-md text-fg">
          미리보기
        </h2>
        <p className="text-caption text-fg-tertiary">
          메인에서 이렇게 보여요 · 대표 이미지 없음
        </p>
      </div>
      <ListCard title="목록 제목" author={{ name: "지우" }} />
      <div className="flex flex-col gap-2 rounded-lg border p-4">
        <h3 className="text-caption text-fg-tertiary">등록하려면</h3>
        <ul className="flex flex-col gap-2">
          {checks.map((check) => (
            <li
              key={check.label}
              className={cn(
                "flex items-center gap-2 text-body-sm",
                check.done ? "text-fg-secondary" : "text-fg-tertiary",
              )}
            >
              {check.done ? (
                <Check className="size-icon-sm shrink-0" strokeWidth={1.75} />
              ) : (
                <Circle className="size-icon-sm shrink-0" strokeWidth={1.75} />
              )}
              <span>{check.label}</span>
              <span className="sr-only">{check.done ? "완료" : "남음"}</span>
            </li>
          ))}
        </ul>
      </div>
      <Button variant="primary" className="w-full" disabled>
        등록
      </Button>
    </aside>
  );
}
