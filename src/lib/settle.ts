export type Balance = { name: string; net: number };
export type Transfer = { from: string; to: string; amount: number };

/**
 * Works out who pays whom after a cash game so that everyone ends up square.
 * The biggest loser pays the biggest winner first, which keeps the number of
 * payments low: never more than one fewer than the number of players.
 *
 * `net` is what a player won (positive) or lost (negative). The nets must add
 * up to zero; `imbalance` reports the difference when they do not.
 */
export function settleUp(balances: Balance[]): { transfers: Transfer[]; imbalance: number } {
  const imbalance = balances.reduce((sum, b) => sum + b.net, 0);
  const debtors = balances.filter((b) => b.net < 0).map((b) => ({ name: b.name, left: -b.net }));
  const creditors = balances.filter((b) => b.net > 0).map((b) => ({ name: b.name, left: b.net }));
  const transfers: Transfer[] = [];

  while (debtors.length > 0 && creditors.length > 0) {
    debtors.sort((a, b) => b.left - a.left);
    creditors.sort((a, b) => b.left - a.left);
    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.left, creditor.left);
    transfers.push({ from: debtor.name, to: creditor.name, amount });
    debtor.left -= amount;
    creditor.left -= amount;
    if (debtor.left === 0) debtors.shift();
    if (creditor.left === 0) creditors.shift();
  }

  return { transfers, imbalance };
}
