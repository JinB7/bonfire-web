import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/styles/utils";

const DEFAULT_LABEL = {
  naver: "네이버로 시작하기",
  kakao: "카카오로 시작하기",
} as const;

export interface SocialButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "variant" | "size"
> {
  provider: "naver" | "kakao";
  /** 각 사 공식 가이드의 20px 로고. 없으면 빈 자리(점선)만 그린다 */
  logo?: ReactNode;
}

export function SocialButton({
  provider,
  logo,
  children,
  className,
  ...props
}: SocialButtonProps) {
  return (
    <Button
      variant={provider}
      size="xl"
      className={cn("relative w-full max-w-[360px]", className)}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 left-4 inline-flex size-icon-md -translate-y-1/2",
          !logo && "rounded-xs border border-dashed border-current",
        )}
      >
        {logo}
      </span>
      <span>{children ?? DEFAULT_LABEL[provider]}</span>
    </Button>
  );
}
