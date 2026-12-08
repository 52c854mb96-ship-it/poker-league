import { describe, expect, it } from "vitest";
import { PAYOUT_SHARES, splitPrizePool, suggestPaidPlaces } from "@/lib/payouts";
import { settleUp } from "@/lib/settle";

describe("prize pool split", () => {
  it("uses shares that add up to 100", () => {
    for (const shares of Object.values(PAYOUT_SHARES)) {
      expect(shares.reduce((a, b) => a + b, 0)).toBe(100);
    }
  });

  it("always pays out exactly the pool", () => {
    for (const pool of [100, 950, 1234, 20000]) {
      for (let places = 1; places <= 6; places++) {
        for (const roundTo of [1, 10, 50]) {
          const total = splitPrizePool(pool, places, roundTo).reduce((s, p) => s + p.amount, 0);
          expect(total).toBe(pool);
        }
      }
    }
  });

  it("rounds lower places and gives the remainder to the winner", () => {
    expect(splitPrizePool(1250, 3, 50).map((p) => p.amount)).toEqual([650, 350, 250]);
  });

  it("never pays a lower place more than a higher one", () => {
    const amounts = splitPrizePool(1730, 5, 10).map((p) => p.amount);
    expect([...amounts].sort((a, b) => b - a)).toEqual(amounts);
  });

  it("suggests about one paid place per four players", () => {
    expect([3, 6, 9, 15, 20, 40].map(suggestPaidPlaces)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("settling up", () => {
  it("squares everyone with few payments", () => {
    const { transfers, imbalance } = settleUp([
      { name: "Ada", net: 300 },
      { name: "Ben", net: -200 },
      { name: "Cy", net: -150 },
      { name: "Di", net: 50 },
    ]);
    expect(imbalance).toBe(0);
    expect(transfers).toEqual([
      { from: "Ben", to: "Ada", amount: 200 },
      { from: "Cy", to: "Ada", amount: 100 },
      { from: "Cy", to: "Di", amount: 50 },
    ]);
  });

  it("leaves every player at zero and needs at most n - 1 payments", () => {
    const balances = [
      { name: "A", net: 410 },
      { name: "B", net: -90 },
      { name: "C", net: -320 },
      { name: "D", net: 125 },
      { name: "E", net: -125 },
    ];
    const { transfers } = settleUp(balances);
    expect(transfers.length).toBeLessThanOrEqual(balances.length - 1);
    for (const b of balances) {
      const paid = transfers.filter((t) => t.from === b.name).reduce((s, t) => s + t.amount, 0);
      const got = transfers.filter((t) => t.to === b.name).reduce((s, t) => s + t.amount, 0);
      expect(b.net + paid - got).toBe(0);
    }
  });

  it("reports when the table does not balance", () => {
    expect(settleUp([{ name: "A", net: 100 }, { name: "B", net: -60 }]).imbalance).toBe(40);
  });
});

describe("private game reminder", () => {
  it("stays quiet inside the Norwegian limits and for other currencies", async () => {
    const { privateGameReminder } = await import("@/lib/limits");
    expect(privateGameReminder({ currency: "NOK", largestStake: 100_000, players: 20 })).toBeNull();
    expect(privateGameReminder({ currency: "EUR", largestStake: 900_000, players: 40 })).toBeNull();
  });

  it("speaks up past 1,000 kr per player or 20 players", async () => {
    const { privateGameReminder } = await import("@/lib/limits");
    expect(privateGameReminder({ currency: "NOK", largestStake: 100_100, players: 6 })).toContain(
      "more than 1,000 kr staked by one player",
    );
    expect(privateGameReminder({ currency: "NOK", largestStake: 20_000, players: 21 })).toContain(
      "more than 20 players",
    );
  });
});
