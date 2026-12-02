import { GameRow } from "@/features/game-list/components/game-row";
import type { GameListDetail } from "@/features/game-list/types/game-list";

export interface ListGamesSectionProps {
  games: GameListDetail["games"];
}

export function ListGamesSection({ games }: ListGamesSectionProps) {
  return (
    <section aria-labelledby="games-title" className="pt-8">
      <div className="flex items-baseline gap-2">
        <h2 id="games-title" className="text-heading-lg text-fg">
          이 목록의 게임
        </h2>
        <span className="text-caption text-fg-tertiary">{games.length}개</span>
      </div>
      <div>
        {games.map((game) => (
          <GameRow
            key={game.appId}
            name={game.name}
            comment={game.comment ?? undefined}
            description={game.shortDescription ?? undefined}
            imageSrc={game.headerImageUrl ?? undefined}
            imageAlt={game.name}
            steamHref={`${process.env.NEXT_PUBLIC_STEAM_STORE_APP_URL}/${game.appId}/?l=koreana`}
          />
        ))}
      </div>
    </section>
  );
}
