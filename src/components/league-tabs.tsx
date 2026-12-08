"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export function LeagueTabs({ leagueId, isAdmin }: { leagueId: string; isAdmin: boolean }) {
  const pathname = usePathname();
  const base = `/leagues/${leagueId}`;
  const tabs = [
    { href: base, label: "Standings", match: (p: string) => p === base || p.startsWith(`${base}/players`) },
    { href: `${base}/sessions`, label: "Sessions" },
    { href: `${base}/activity`, label: "Activity" },
    { href: `${base}/members`, label: "Members" },
    { href: `${base}/seasons`, label: "Seasons" },
    ...(isAdmin ? [{ href: `${base}/settings`, label: "Settings" }] : []),
  ];

  return (
    <nav
      aria-label="League sections"
      className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4"
    >
      {tabs.map((tab) => {
        const active = tab.match ? tab.match(pathname) : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] font-medium transition-colors",
              active
                ? "border-gold text-text"
                : "border-transparent text-muted hover:text-text",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Renders its children except on the scoresheet pages, where the action would be redundant. */
export function HideWhileLogging({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (/\/sessions\/(new|[^/]+\/edit)$/.test(pathname)) return null;
  return <>{children}</>;
}
