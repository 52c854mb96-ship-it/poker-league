/**
 * Prize splits for home tournaments. These are common conventions, not rules:
 * a flatter split keeps more players happy, a steeper one rewards the winner.
 */
export const PAYOUT_SHARES: Record<number, number[]> = {
  1: [100],
  2: [65, 35],
  3: [50, 30, 20],
  4: [45, 27, 18, 10],
  5: [40, 25, 17, 11, 7],
  6: [37, 24, 16, 11, 7, 5],
};

export const MAX_PAID_PLACES = 6;

/** A sensible number of paid places: roughly one in four players. */
export function suggestPaidPlaces(players: number): number {
  if (players < 5) return 1;
  if (players < 8) return 2;
  if (players < 13) return 3;
  if (players < 19) return 4;
  if (players < 28) return 5;
  return 6;
}

export type Payout = { place: number; amount: number; share: number };

/**
 * Splits a prize pool across the paid places. Every prize except first is
 * rounded down to a multiple of `roundTo`; first place takes what is left, so
 * the prizes always add up to exactly the pool.
 */
export function splitPrizePool(pool: number, places: number, roundTo = 1): Payout[] {
  const paid = Math.min(Math.max(1, Math.floor(places)), MAX_PAID_PLACES);
  const shares = PAYOUT_SHARES[paid];
  const step = roundTo > 0 ? roundTo : 1;
  if (!(pool > 0)) return shares.map((share, i) => ({ place: i + 1, amount: 0, share }));

  const amounts = shares.map((share) => Math.floor((pool * share) / 100 / step) * step);
  const others = amounts.slice(1).reduce((sum, amount) => sum + amount, 0);
  amounts[0] = pool - others;
  return shares.map((share, i) => ({ place: i + 1, amount: amounts[i], share }));
}
