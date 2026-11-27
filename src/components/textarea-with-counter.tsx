import { useId, type ComponentProps } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/styles/utils";

export interface TextareaWithCounterProps extends Omit<
  ComponentProps<typeof Textarea>,
  "value" | "defaultValue"
> {
  /** 입력한 글. 카운터가 이 글자 수를 센다 */
  value: string;
  /** 오른쪽 아래 "N/한도" 카운터의 한도. 넘어도 입력은 막지 않고 카운터만 danger로 바뀐다 */
  limit: number;
}

export function TextareaWithCounter({
  value,
  limit,
  "aria-describedby": describedBy,
  ...props
}: TextareaWithCounterProps) {
  const counterId = useId();

  return (
    <div className="flex flex-col gap-2">
      <Textarea
        value={value}
        aria-describedby={
          describedBy ? `${describedBy} ${counterId}` : counterId
        }
        {...props}
      />
      <span
        id={counterId}
        className={cn(
          "self-end text-caption text-fg-tertiary",
          value.length > limit && "text-danger",
        )}
      >
        {value.length}/{limit}
      </span>
    </div>
  );
}
