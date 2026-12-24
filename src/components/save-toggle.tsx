import { Bookmark } from "lucide-react";
import type { ComponentProps } from "react";
import { Toggle } from "@/components/ui/toggle";

export interface SaveToggleProps extends Omit<
  ComponentProps<typeof Toggle>,
  "pressed" | "defaultPressed" | "variant" | "children"
> {
  /** 켜지면 bookmark를 채우고 "저장됨 N"으로 바꾼다. aria-pressed는 Toggle이 붙인다 */
  saved: boolean;
  /** 저장 수. 천 단위 쉼표로 쓴다. 없으면 숫자 없이 "저장"만 쓴다 */
  count?: number;
}

export function SaveToggle({ saved, count, ...props }: SaveToggleProps) {
  return (
    <Toggle variant="outline" pressed={saved} {...props}>
      <Bookmark strokeWidth={1.75} fill={saved ? "currentColor" : "none"} />
      {saved ? "저장됨" : "저장"}
      {count !== undefined && ` ${count.toLocaleString("ko-KR")}`}
    </Toggle>
  );
}
