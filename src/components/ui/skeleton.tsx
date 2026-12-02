import { cn } from "@/lib/styles/utils";

function Skeleton({
  className,
  image,
  ...props
}: React.ComponentProps<"div"> & {
  /** 460:215 게임 이미지 자리 */
  image?: boolean;
}) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-[pulse_1.4s_ease-out_infinite] rounded-sm bg-line motion-reduce:animate-none",
        image && "aspect-[460/215] w-full rounded-md",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
