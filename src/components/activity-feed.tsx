import Link from "next/link";
import type { ReactNode } from "react";
import type { LeagueFormat } from "@/db/schema";
import type { ActivityEntry } from "@/lib/data/activity";
import { formatDate, formatDateRange, formatRelative } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Card } from "./ui";

type Context = { leagueId: string; format: LeagueFormat; currency: string };

const text = (value: unknown): string => (typeof value === "string" ? value : "");
const num = (value: unknown): number => (typeof value === "number" ? value : 0);

function Strong({ children }: { children: ReactNode }) {
  return <span className="font-medium text-text">{children}</span>;
}

function scoreText(value: number, ctx: Context): string {
  return ctx.format === "tournament"
    ? `${value} pt${value === 1 ? "" : "s"}`
    : formatMoney(value, ctx.currency, { signed: true });
}

function describe(entry: ActivityEntry, ctx: Context): { body: ReactNode; href?: string } {
  const d = entry.data;
  const actor = <Strong>{entry.actorName ?? "Someone"}</Strong>;
  const date = text(d.playedOn) ? formatDate(text(d.playedOn), { year: false }) : "";
  const gameHref = text(d.gameId) ? `/leagues/${ctx.leagueId}/sessions/${text(d.gameId)}` : undefined;
  const range =
    text(d.startsOn) && text(d.endsOn) ? formatDateRange(text(d.startsOn), text(d.endsOn)) : "";
  const top = text(d.topName) ? (
    <>
      {" "}
      · {ctx.format === "tournament" ? "won by " : ""}
      <Strong>{text(d.topName)}</Strong>
      {ctx.format === "cash" ? ` ${scoreText(num(d.topValue), ctx)}` : ""}
    </>
  ) : null;

  switch (entry.type) {
    case "league_created":
      return { body: <>{actor} created the league</> };
    case "member_joined":
      return { body: <>{actor} joined the league</> };
    case "member_left":
      return { body: <>{actor} left the league</> };
    case "member_removed":
      return { body: <>{actor} removed <Strong>{text(d.name)}</Strong></> };
    case "role_changed":
      return {
        body: entry.actorName ? (
          <>
            {actor} made <Strong>{text(d.name)}</Strong>{" "}
            {d.role === "admin" ? "an admin" : "a regular member"}
          </>
        ) : (
          <>
            <Strong>{text(d.name)}</Strong> became an admin
          </>
        ),
      };
    case "guest_linked":
      return {
        body: (
          <>
            {actor} linked guest <Strong>{text(d.guestName)}</Strong> to{" "}
            <Strong>{text(d.name)}</Strong>
          </>
        ),
      };
    case "season_created":
      return { body: <>{actor} created <Strong>{text(d.seasonName)}</Strong> ({range})</> };
    case "season_updated":
      return { body: <>{actor} changed <Strong>{text(d.seasonName)}</Strong> to {range}</> };
    case "season_ended": {
      const podium = Array.isArray(d.podium)
        ? (d.podium as { name: string; rank: number; value: number }[])
        : [];
      return {
        href: text(d.seasonId) ? `/leagues/${ctx.leagueId}?season=${text(d.seasonId)}` : undefined,
        body: (
          <>
            <Strong>{text(d.seasonName)}</Strong> has finished
            {podium.length > 0 ? (
              <>
                . Champion: <Strong>{podium[0].name}</Strong> ({scoreText(podium[0].value, ctx)})
              </>
            ) : (
              " with no sessions played"
            )}
          </>
        ),
      };
    }
    case "game_logged":
      return {
        href: gameHref,
        body: (
          <>
            {actor} logged the {date} session · {num(d.players)} players{top}
          </>
        ),
      };
    case "game_opened":
      return { href: gameHref, body: <>{actor} opened a scoresheet for {date}</> };
    case "game_line_added":
      return { href: gameHref, body: <>{actor} added their line to the {date} sheet</> };
    case "game_finalised":
      return { href: gameHref, body: <>{actor} finalised the {date} session{top}</> };
    case "game_edited":
      return { href: gameHref, body: <>{actor} edited the {date} session</> };
    case "game_deleted":
      return { body: <>{actor} deleted the {date} session</> };
    case "invite_regenerated":
      return { body: <>{actor} replaced the invite code</> };
    default:
      return { body: <>{actor} updated the league</> };
  }
}

export function ActivityFeed({ entries, ...ctx }: Context & { entries: ActivityEntry[] }) {
  return (
    <Card className="overflow-hidden">
      <ol>
        {entries.map((entry) => {
          const { body, href } = describe(entry, ctx);
          const content = (
            <>
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-dim" aria-hidden />
              <span className="min-w-0 flex-1 text-[15px] leading-snug text-muted">{body}</span>
              <time
                dateTime={entry.createdAt.toISOString()}
                className="tabular shrink-0 pt-0.5 text-[13px] text-faint"
              >
                {formatRelative(entry.createdAt)}
              </time>
            </>
          );
          return (
            <li key={entry.id} className="border-b border-line last:border-b-0">
              {href ? (
                <Link href={href} className="flex gap-3 px-4 py-3 transition-colors hover:bg-raised">
                  {content}
                </Link>
              ) : (
                <div className="flex gap-3 px-4 py-3">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
