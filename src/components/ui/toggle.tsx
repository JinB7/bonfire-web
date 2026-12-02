"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/styles/utils";

const toggleVariants = cva(
  "group/toggle inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap transition-colors duration-fast ease-out select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm",
  {
    variants: {
      variant: {
        chip: "relative h-control-md rounded-full border border-line-strong px-3 text-label-md text-fg-secondary after:absolute after:top-1/2 after:left-1/2 after:size-[max(100%,var(--control-lg))] after:-translate-x-1/2 after:-translate-y-1/2 hover:bg-surface-overlay disabled:border-line disabled:bg-transparent disabled:text-fg-disabled aria-pressed:border-line-selected aria-pressed:bg-surface-selected aria-pressed:text-fg md:h-control-sm md:after:hidden",
        outline:
          "h-control-lg rounded-md border border-line-strong px-3 text-label-md text-fg hover:bg-surface-selected aria-pressed:border-line-selected aria-pressed:bg-surface-selected md:h-control-md",
      },
    },
    defaultVariants: {
      variant: "chip",
    },
  },
);

function Toggle({
  className,
  variant = "chip",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
