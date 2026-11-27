import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/styles/utils";

export interface FilterChipProps extends Omit<
  ComponentProps<typeof Toggle>,
  "pressed" | "defaultPressed"
> {
  selected?: boolean;
}

export function FilterChip({
  selected = false,
  children,
  ...props
}: FilterChipProps) {
  return (
    <Toggle pressed={selected} {...props}>
      {selected && <Check strokeWidth={1.75} />}
      {children}
    </Toggle>
  );
}

export interface FilterChipGroupProps {
  label: string;
  count?: number;
  limit?: number;
  counterEnd?: boolean;
  children?: ReactNode;
  className?: string;
}

export function FilterChipGroup({
  label,
  count = 0,
  limit,
  counterEnd = false,
  children,
  className,
}: FilterChipGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <div className="flex items-baseline gap-2 text-caption text-fg-tertiary">
        <span>{label}</span>
        {limit !== undefined && (
          <span
            className={cn(
              count >= limit && "text-fg",
              counterEnd && "ml-auto tabular-nums",
            )}
          >
            {count}/{limit}
          </span>
        )}
      </div>
      <div className="-my-0.5 flex [scrollbar-width:none] gap-2 overflow-x-auto py-0.5 md:my-0 md:flex-wrap md:overflow-visible md:py-0">
        {children}
      </div>
    </div>
  );
}
