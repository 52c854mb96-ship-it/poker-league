import { describe, expect, it } from "vitest";
import {
  assignRanks,
  cashNet,
  positionsAreComplete,
  tableImbalance,
  tournamentCost,
  tournamentPoints,
} from "@/lib/scoring";

describe("tournamentPoints", () => {
  it("gives the documented ladder for six players", () => {
    const ladder = [1, 2, 3, 4, 5, 6].map((p) => tournamentPoints(p, 6));
    expect(ladder).toEqual([8, 5, 4, 3, 2, 1]);
  });

  it("rewards beating a bigger field", () => {
    expect(tournamentPoints(1, 8)).toBeGreaterThan(tournamentPoints(1, 4));
  });

  it("gives a lone player one point and no winner bonus", () => {
    expect(tournamentPoints(1, 1)).toBe(1);
  });

  it("returns zero for impossible positions", () => {
    expect(tournamentPoints(0, 6)).toBe(0);
    expect(tournamentPoints(7, 6)).toBe(0);
    expect(tournamentPoints(1.5, 6)).toBe(0);
  });
});

describe("cash games", () => {
  it("computes net as cash-out minus buy-in", () => {
    expect(cashNet(10000, 14500)).toBe(4500);
    expect(cashNet(10000, 0)).toBe(-10000);
  });

  it("reports zero imbalance for a balanced table", () => {
    expect(
      tableImbalance([
        { buyIn: 10000, cashOut: 25000 },
        { buyIn: 10000, cashOut: 5000 },
        { buyIn: 10000, cashOut: 0 },
      ]),
    ).toBe(0);
  });

  it("reports the size and direction of an imbalance", () => {
    expect(tableImbalance([{ buyIn: 100, cashOut: 150 }])).toBe(50);
    expect(tableImbalance([{ buyIn: 100, cashOut: 20 }])).toBe(-80);
  });
});

describe("tournamentCost", () => {
  it("adds one buy-in per rebuy", () => {
    expect(tournamentCost(2000, 0)).toBe(2000);
    expect(tournamentCost(2000, 2)).toBe(6000);
  });
});

describe("positionsAreComplete", () => {
  it("accepts 1..n in any order", () => {
    expect(positionsAreComplete([3, 1, 2])).toBe(true);
  });

  it("rejects ties, gaps and blanks", () => {
    expect(positionsAreComplete([1, 1, 2])).toBe(false);
    expect(positionsAreComplete([1, 3])).toBe(false);
    expect(positionsAreComplete([1, null])).toBe(false);
  });
});

describe("assignRanks", () => {
  it("shares ranks on ties and skips the next rank", () => {
    const ranked = assignRanks(
      [{ s: 10 }, { s: 7 }, { s: 7 }, { s: 3 }],
      (row) => row.s,
    );
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 2, 4]);
  });
});

describe("ordinal", () => {
  it("adds the right English suffix", async () => {
    const { ordinal } = await import("@/lib/scoring");
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111].map(ordinal)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "23rd", "101st", "111th",
    ]);
  });
});
