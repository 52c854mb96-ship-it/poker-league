import Link from "next/link";
import type { LeagueFormat } from "@/db/schema";
import type { LeaderboardRow } from "@/lib/data/leaderboard";
import { cn } from "@/lib/cn";
import { Avatar, Badge, Card, Money } from "./ui";

/**
 * The season table. First place gets the gold treatment; second and third are
 * marked more quietly so the podium reads at a glance.
 */
export function Leaderboard({
  rows,
  format,
  currency,
  leagueId,
  seasonParam,
  highlightPlayerId,
}: {
  rows: LeaderboardRow[];
  format: LeagueFormat;
  currency: string;
  leagueId: string;
  /** Carried into player links so stats open for the same period. */
  seasonParam?: string;
  highlightPlayerId?: string;
}) {
  const isTournament = format === "tournament";
  const showsMoney = !isTournament || rows.some((row) => row.net !== 0);
  const query = seasonParam ? `?season=${seasonParam}` : "";

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
        <span className="w-6 text-center">#</span>
        <span className="flex-1">Player</span>
        <span className="hidden w-14 text-right sm:block">Played</span>
        <span className="hidden w-14 text-right sm:block">{isTournament ? "Wins" : "Up"}</span>
        {isTournament && showsMoney ? (
          <span className="hidden w-24 text-right sm:block">Net</span>
        ) : null}
        <span className="w-24 text-right">{isTournament ? "Points" : "Net"}</span>
      </div>
      <ol>
        {rows.map((row) => (
          <li key={row.playerId} className="border-b border-line last:border-b-0">
            <Link
              href={`/leagues/${leagueId}/players/${row.playerId}${query}`}
              className={cn(
                "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised",
                row.rank === 1 && "bg-gold/[0.06] hover:bg-gold/[0.1]",
              )}
            >
              <span
                className={cn(
                  "tabular flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                  row.rank === 1 && "bg-gold text-ink",
                  row.rank === 2 && "border border-muted/60 text-text",
                  row.rank === 3 && "border border-gold-dim text-gold-dim",
                  row.rank > 3 && "text-faint",
                )}
              >
                {row.rank}
              </span>
              <Avatar name={row.name} seed={row.playerId} size={34} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "truncate font-medium",
                      row.playerId === highlightPlayerId && "text-gold-bright",
                    )}
                  >
                    {row.name}
                  </span>
                  {row.isGuest ? <Badge>Guest</Badge> : null}
                </span>
                <span className="tabular block text-[13px] text-muted sm:hidden">
                  {row.games} played ·{" "}
                  {isTournament
                    ? `${row.wins} win${row.wins === 1 ? "" : "s"}`
                    : `${row.wins} up`}
                </span>
              </span>
              <span className="tabular hidden w-14 text-right text-sm text-muted sm:block">
                {row.games}
              </span>
              <span className="tabular hidden w-14 text-right text-sm text-muted sm:block">
                {row.wins}
              </span>
              {isTournament && showsMoney ? (
                <span className="hidden w-24 text-right text-sm sm:block">
                  <Money amount={row.net} currency={currency} />
                </span>
              ) : null}
              <span className="w-24 text-right text-[17px]">
                {isTournament ? (
                  <span className={cn("tabular font-semibold", row.rank === 1 && "text-gold")}>
                    {row.points}
                  </span>
                ) : (
                  <Money amount={row.net} currency={currency} className="font-semibold" />
                )}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}
