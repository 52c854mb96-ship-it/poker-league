import Link from "next/link";
import { ArrowDown, ArrowUp, Crown } from "lucide-react";
import type { LeagueFormat } from "@/db/schema";
import type { LeaderboardRow } from "@/lib/data/leaderboard";
import { cn } from "@/lib/cn";
import { Avatar, Badge, Card, Money } from "./ui";

function Movement({ change }: { change: number | "new" | undefined }) {
  if (change === undefined || change === 0) return null;
  if (change === "new") {
    return <span className="text-[12px] font-medium text-gold">new</span>;
  }
  const up = change > 0;
  const places = Math.abs(change);
  return (
    <span
      className={cn(
        "tabular inline-flex items-center text-[12px] font-semibold",
        up ? "text-win" : "text-loss",
      )}
      title={`${up ? "Up" : "Down"} ${places} place${places === 1 ? "" : "s"} since the last session`}
    >
      {up ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden />}
      {places}
      <span className="sr-only">
        {up ? " places up" : " places down"} since the last session
      </span>
    </span>
  );
}

/**
 * The season table. The leader gets a taller, gold-lit row; second and third
 * are marked more quietly so the podium reads at a glance.
 */
export function Leaderboard({
  rows,
  format,
  currency,
  leagueId,
  seasonParam,
  highlightPlayerId,
  movement,
  champion,
}: {
  rows: LeaderboardRow[];
  format: LeagueFormat;
  currency: string;
  leagueId: string;
  /** Carried into player links so stats open for the same period. */
  seasonParam?: string;
  highlightPlayerId?: string;
  /** Places gained or lost since the previous session. */
  movement?: Map<string, number | "new"> | null;
  /** Winner of the last finished season. */
  champion?: { playerId: string; seasonName: string } | null;
}) {
  const isTournament = format === "tournament";
  const showsMoney = !isTournament || rows.some((row) => row.net !== 0);
  const query = seasonParam ? `?season=${seasonParam}` : "";

  return (
    <Card className="overflow-hidden">
      <div className="hidden items-center gap-3 border-b border-line px-4 py-2 text-[12px] text-faint sm:flex">
        <span className="w-7" />
        <span className="flex-1">Player</span>
        <span className="w-14 text-right">Played</span>
        <span className="w-14 text-right">{isTournament ? "Wins" : "Up"}</span>
        {isTournament && showsMoney ? <span className="w-24 text-right">Net</span> : null}
        <span className="w-24 text-right">{isTournament ? "Points" : "Net"}</span>
      </div>
      <ol className="rise-list">
        {rows.map((row) => {
          const leader = row.rank === 1;
          return (
            <li key={row.playerId} className="border-b border-line last:border-b-0">
              <Link
                href={`/leagues/${leagueId}/players/${row.playerId}${query}`}
                className={cn(
                  "flex items-center gap-3 px-4 transition-colors hover:bg-raised active:bg-raised",
                  leader ? "leader-row py-4" : "py-3",
                )}
              >
                <span
                  className={cn(
                    "tabular flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    leader && "btn-primary text-ink",
                    row.rank === 2 && "bg-[#b9c2bd]/15 text-[#cfd6d2] ring-1 ring-[#b9c2bd]/40",
                    row.rank === 3 && "bg-[#b07a45]/15 text-[#d19a66] ring-1 ring-[#b07a45]/45",
                    row.rank > 3 && "text-faint",
                  )}
                >
                  {row.rank}
                </span>
                <Avatar
                  name={row.name}
                  seed={row.playerId}
                  image={row.image}
                  size={leader ? 44 : 36}
                  className={leader ? "ring-2 ring-gold/70" : undefined}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "truncate",
                        leader ? "font-display text-[19px] leading-snug" : "font-medium",
                        row.playerId === highlightPlayerId && "text-gold-bright",
                      )}
                    >
                      {row.name}
                    </span>
                    {champion?.playerId === row.playerId ? (
                      <span title={`${champion.seasonName} champion`} className="shrink-0 text-gold">
                        <Crown className="size-4" aria-hidden />
                        <span className="sr-only">{champion.seasonName} champion</span>
                      </span>
                    ) : null}
                    {row.isGuest ? <Badge>Guest</Badge> : null}
                    <Movement change={movement?.get(row.playerId)} />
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
                <span className={cn("w-24 text-right", leader ? "text-[19px]" : "text-[17px]")}>
                  {isTournament ? (
                    <span className={cn("tabular font-semibold", leader && "text-gold")}>
                      {row.points}
                    </span>
                  ) : (
                    <Money amount={row.net} currency={currency} className="font-semibold" />
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
