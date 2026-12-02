import { ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { GameImage } from "@/features/game-list/components/game-image";
import { cn } from "@/lib/styles/utils";

export interface GameRowProps {
  name: string;
  comment?: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  steamHref: string;
  className?: string;
}

export function GameRow({
  name,
  comment,
  description,
  imageSrc,
  imageAlt,
  steamHref,
  className,
}: GameRowProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 py-6 not-first:border-t md:flex-row md:items-start",
        className,
      )}
    >
      <GameImage
        src={imageSrc}
        alt={imageAlt}
        className="shrink-0 rounded-sm md:w-[184px]"
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <h3 className="text-heading-md text-fg">{name}</h3>
        {comment && (
          <blockquote className="self-stretch border-l-2 border-line-voice pl-3 text-quote-lg text-fg">
            {comment}
          </blockquote>
        )}
        {description && (
          <p className="line-clamp-2 text-body-sm text-fg-tertiary">
            {description}
          </p>
        )}
        <a
          href={steamHref}
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "mt-1",
          )}
        >
          스팀에서 보기
          <ExternalLink strokeWidth={1.75} />
        </a>
      </div>
    </div>
  );
}
