import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export interface IconButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "variant" | "size" | "children"
> {
  /** lucide-react 아이콘 (예: Ellipsis) */
  icon: LucideIcon;
  /** aria-label과 툴팁(title)이 된다 */
  label: string;
}

export function IconButton({ icon: Icon, label, ...props }: IconButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon strokeWidth={1.75} />
    </Button>
  );
}
