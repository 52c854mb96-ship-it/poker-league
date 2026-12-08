/**
 * Norway allows private poker for money only within set limits
 * (pengespillforskriften § 36 b): at most 20 players and at most 1,000 kroner
 * staked per player per gathering. The scoresheet mentions it when a sheet in
 * kroner goes past either number. It is a reminder, never a block: the app
 * records what happened and does not police the game.
 */
export const NORWAY_MAX_STAKE_MINOR = 1000 * 100;
export const NORWAY_MAX_PLAYERS = 20;

export function privateGameReminder(sheet: {
  currency: string;
  /** The most any one player put in, in minor units. */
  largestStake: number;
  players: number;
}): string | null {
  if (sheet.currency !== "NOK") return null;
  const overStake = sheet.largestStake > NORWAY_MAX_STAKE_MINOR;
  const overPlayers = sheet.players > NORWAY_MAX_PLAYERS;
  if (!overStake && !overPlayers) return null;
  const what = [
    overStake ? "more than 1,000 kr staked by one player" : null,
    overPlayers ? "more than 20 players" : null,
  ]
    .filter(Boolean)
    .join(" and ");
  return `This sheet has ${what}. In Norway, private poker for money is only allowed up to 1,000 kr per player per gathering and 20 players.`;
}
