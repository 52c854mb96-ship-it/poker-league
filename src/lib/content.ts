/** The public guides and tools, listed once and reused by menus and the sitemap. */
export type ContentEntry = {
  href: string;
  title: string;
  description: string;
  /** ISO date the page was last revised. */
  updated: string;
};

export const GUIDES: ContentEntry[] = [
  {
    href: "/guides/how-to-run-a-home-poker-league",
    title: "How to run a home poker league",
    description:
      "From one-off game nights to a season with a leaderboard: formats, schedules, house rules and the bookkeeping that keeps it friendly.",
    updated: "2026-12-08",
  },
  {
    href: "/guides/poker-league-points-systems",
    title: "Poker league points systems, explained",
    description:
      "Four ways to score a tournament league, what each one rewards, and a calculator for the system that scales with turnout.",
    updated: "2026-12-08",
  },
  {
    href: "/guides/cash-game-or-tournament-league",
    title: "Cash game or tournament league?",
    description:
      "The two formats reward different things. How to pick the one that fits your group, and why mixing them on one leaderboard goes wrong.",
    updated: "2026-12-08",
  },
  {
    href: "/guides/settling-up-after-a-cash-game",
    title: "Settling up after a cash game",
    description:
      "Why the numbers never add up at 2 a.m., how to find the mistake, and how to square the table with the fewest payments.",
    updated: "2026-12-08",
  },
  {
    href: "/guides/home-tournament-payouts",
    title: "Prize payouts for home tournaments",
    description:
      "How many places to pay, how steep to make the split, and how to handle rebuys, chops and the bubble without an argument.",
    updated: "2026-12-08",
  },
  {
    href: "/guides/home-poker-in-norway",
    title: "Home poker in Norway: what the rules say",
    description:
      "A plain-language summary of the Norwegian rules for private poker among friends, with links to the official sources.",
    updated: "2026-12-08",
  },
];

export const TOOLS: ContentEntry[] = [
  {
    href: "/tools/payout-calculator",
    title: "Tournament payout calculator",
    description: "Enter players and buy-in to get a prize split that adds up to the pool.",
    updated: "2026-12-08",
  },
  {
    href: "/tools/settle-up",
    title: "Cash game settle-up calculator",
    description: "Enter what everyone bought in for and cashed out, and see who pays whom.",
    updated: "2026-12-08",
  },
  {
    href: "/tools/points-calculator",
    title: "League points calculator",
    description: "See the points each finishing place earns for any number of players.",
    updated: "2026-12-08",
  },
];
