/**
 * Pure scoring rules. No database or framework imports, so these are easy to
 * test and safe to run in the browser for live previews on the scoresheet.
 */

/** Bonus points awarded to the tournament winner on top of the ladder. */
export const WINNER_BONUS = 2;

/**
 * Tournament points scale with turnout: last place earns 1, each place above
 * earns one more, and the winner gets a bonus. With six players the ladder is
 * 8, 5, 4, 3, 2, 1.
 */
export function tournamentPoints(position: number, fieldSize: number): number {
  if (!Number.isInteger(position) || !Number.isInteger(fieldSize)) return 0;
  if (fieldSize < 1 || position < 1 || position > fieldSize) return 0;
  const ladder = fieldSize - position + 1;
  return position === 1 && fieldSize > 1 ? ladder + WINNER_BONUS : ladder;
}

export function cashNet(buyIn: number, cashOut: number): number {
  return cashOut - buyIn;
}

/** A tournament player's cost: one buy-in plus one per rebuy. */
export function tournamentCost(buyIn: number, rebuys: number): number {
  return buyIn * (1 + Math.max(0, rebuys));
}

/**
 * Money in versus money out across the table. Zero means the sheet balances;
 * positive means more was paid out than was put in.
 */
export function tableImbalance(
  lines: { buyIn: number; cashOut: number }[],
): number {
  return lines.reduce((sum, line) => sum + line.cashOut - line.buyIn, 0);
}

/** True when positions are exactly 1..n with no gaps or ties. */
export function positionsAreComplete(positions: (number | null)[]): boolean {
  const n = positions.length;
  const seen = new Set<number>();
  for (const position of positions) {
    if (position === null || !Number.isInteger(position)) return false;
    if (position < 1 || position > n || seen.has(position)) return false;
    seen.add(position);
  }
  return true;
}

/**
 * Standard competition ranking ("1, 2, 2, 4"): equal scores share a rank and
 * the next rank skips. Input must already be sorted best-first.
 */
export function assignRanks<T>(rows: T[], score: (row: T) => number): (T & { rank: number })[] {
  let previousScore: number | null = null;
  let previousRank = 0;
  return rows.map((row, index) => {
    const value = score(row);
    const rank = value === previousScore ? previousRank : index + 1;
    previousScore = value;
    previousRank = rank;
    return { ...row, rank };
  });
}

/** 1 -> "1st", 2 -> "2nd", 11 -> "11th", 23 -> "23rd". */
export function ordinal(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  const suffix = ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}
