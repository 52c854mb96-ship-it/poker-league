"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, History, Plus, Trophy, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const LOGGING = /\/sessions\/(new|[^/]+\/edit)$/;

/**
 * League navigation. Phones get a thumb-reach bar at the bottom with the
 * "log a session" action in the middle; wider screens get a row of tabs.
 */
export function LeagueNav({
  leagueId,
  isAdmin,
  canLog,
}: {
  leagueId: string;
  isAdmin: boolean;
  canLog: boolean;
}) {
  const pathname = usePathname();
  const base = `/leagues/${leagueId}`;
  if (!pathname.startsWith(base)) return null;

  const onStandings = pathname === base || pathname.startsWith(`${base}/players`);
  const onLeague = ["/members", "/seasons", "/settings"].some((p) => pathname.startsWith(base + p));
  const logging = LOGGING.test(pathname);

  const leagueLinks = [
    { href: `${base}/members`, label: "Members" },
    { href: `${base}/seasons`, label: "Seasons" },
    ...(isAdmin ? [{ href: `${base}/settings`, label: "Settings" }] : []),
  ];
  const tabs = [
    { href: base, label: "Standings", active: onStandings },
    { href: `${base}/sessions`, label: "Sessions", active: pathname.startsWith(`${base}/sessions`) },
    { href: `${base}/activity`, label: "Activity", active: pathname.startsWith(`${base}/activity`) },
    ...leagueLinks.map((link) => ({ ...link, active: pathname.startsWith(link.href) })),
  ];

  const bar: { href: string; label: string; icon: LucideIcon; active: boolean }[] = [
    { href: base, label: "Standings", icon: Trophy, active: onStandings },
    {
      href: `${base}/sessions`,
      label: "Sessions",
      icon: CalendarDays,
      active: pathname.startsWith(`${base}/sessions`),
    },
    {
      href: `${base}/activity`,
      label: "Activity",
      icon: History,
      active: pathname.startsWith(`${base}/activity`),
    },
    { href: `${base}/members`, label: "League", icon: Users, active: onLeague },
  ];
  const logLink = (
    <Link
      key="log"
      href={`${base}/sessions/new`}
      aria-label="Log a session"
      className="flex items-center justify-center"
    >
      <span className="btn-primary -mt-5 flex size-13 items-center justify-center rounded-full text-ink ring-4 ring-ink transition-transform active:scale-95">
        <Plus className="size-6" strokeWidth={2.4} aria-hidden />
      </span>
    </Link>
  );
  const barItems = bar.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      className={cn(
        "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
        item.active ? "text-gold" : "text-muted active:text-text",
      )}
    >
      <item.icon className="size-5" strokeWidth={item.active ? 2.2 : 1.8} aria-hidden />
      {item.label}
    </Link>
  ));
  if (canLog) barItems.splice(2, 0, logLink);

  return (
    <>
      <nav
        aria-label="League sections"
        className="no-scrollbar -mx-4 hidden gap-1 overflow-x-auto border-b border-line px-4 sm:flex"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] font-medium transition-colors",
              tab.active ? "border-gold text-text" : "border-transparent text-muted hover:text-text",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {onLeague ? (
        <nav
          aria-label="League pages"
          className="flex gap-1 rounded-xl border border-line bg-surface p-1 sm:hidden"
        >
          {leagueLinks.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex-1 rounded-lg py-2 text-center text-sm font-medium transition-colors",
                  active ? "bg-raised text-text shadow-sm" : "text-muted",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      ) : null}

      {logging ? null : (
        <nav
          aria-label="League"
          data-bottom-nav
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
        >
          <div
            className={cn(
              "mx-auto grid max-w-md",
              canLog ? "grid-cols-5" : "grid-cols-4",
            )}
          >
            {barItems}
          </div>
        </nav>
      )}
    </>
  );
}

/** Renders its children except on the scoresheet pages, where the action would be redundant. */
export function HideWhileLogging({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (LOGGING.test(pathname)) return null;
  return <>{children}</>;
}
