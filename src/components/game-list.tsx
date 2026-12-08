import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { LeagueFormat } from "@/db/schema";
import type { GameSummary } from "@/lib/data/games";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "./ui";

export function GameList({
  games,
  leagueId,
  format,
  currency,
}: {
  games: GameSummary[];
  leagueId: string;
  format: LeagueFormat;
  currency: string;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {games.map((game) => (
        <li key={game.id}>
          <Link
            href={`/leagues/${leagueId}/sessions/${game.id}`}
            className="group flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong hover:bg-raised"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-medium">{formatDate(game.playedOn)}</span>
                {game.status === "open" ? <Badge tone="gold">Open sheet</Badge> : null}
                {game.note ? (
                  <span className="truncate text-sm text-muted">{game.note}</span>
                ) : null}
              </div>
              <p className="tabular mt-0.5 truncate text-[13px] text-muted">
                {game.players} player{game.players === 1 ? "" : "s"}
                {game.status === "final" && game.topName
                  ? format === "tournament"
                    ? ` · won by ${game.topName}`
                    : ` · ${game.topName} ${formatMoney(game.topNet ?? 0, currency, { signed: true })}`
                  : game.status === "open"
                    ? " · not counted yet"
                    : ""}
              </p>
            </div>
            <ChevronRight className="size-5 shrink-0 text-faint group-hover:text-text" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
