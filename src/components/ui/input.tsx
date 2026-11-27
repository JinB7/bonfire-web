import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/styles/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-control-lg w-full min-w-0 rounded-md border border-line-strong bg-surface-elevated px-3 text-body-md text-fg outline-hidden transition-colors duration-fast ease-out placeholder:text-fg-tertiary focus:border-2 focus:border-focus-ring focus:px-[calc(var(--spacing-md)-1px)] disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas disabled:text-fg-disabled disabled:placeholder:text-fg-disabled aria-invalid:not-focus:border-danger motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
