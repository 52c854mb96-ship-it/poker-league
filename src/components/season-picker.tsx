import Link from "next/link";
import { cn } from "@/lib/cn";
import type { LeagueContext, Season } from "@/lib/data/leagues";
import { isUuid } from "@/lib/data/leagues";

export type SeasonSelection = {
  /** Null means all-time. */
  season: Season | null;
  /** Value for the ?season= parameter. */
  param: string;
};

/** Works out which period a page should show from its ?season= parameter. */
export function resolveSeason(ctx: LeagueContext, raw: string | string[] | undefined): SeasonSelection {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "all") return { season: null, param: "all" };
  if (value && isUuid(value)) {
    const match = ctx.seasons.find((s) => s.id === value);
    if (match) return { season: match, param: match.id };
  }
  return ctx.currentSeason
    ? { season: ctx.currentSeason, param: ctx.currentSeason.id }
    : { season: null, param: "all" };
}

/** Pills for switching between seasons and the all-time view. */
export function SeasonPicker({
  ctx,
  selected,
  basePath,
}: {
  ctx: LeagueContext;
  selected: SeasonSelection;
  basePath: string;
}) {
  if (ctx.seasons.length === 0) return null;
  const options = [
    ...ctx.seasons.map((s) => ({ param: s.id, label: s.name })),
    { param: "all", label: "All time" },
  ];
  return (
    <nav aria-label="Period" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
      {options.map((option) => {
        const active = option.param === selected.param;
        return (
          <Link
            key={option.param}
            href={`${basePath}?season=${option.param}`}
            aria-current={active ? "true" : undefined}
            className={cn(
              "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              active
                ? "border-gold/60 bg-gold/10 text-gold-bright"
                : "border-line-strong text-muted hover:border-faint hover:text-text",
            )}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
