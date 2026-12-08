import { describe, expect, it } from "vitest";
import { formatMoney, fractionDigits, parseAmount, toInputValue } from "@/lib/money";

describe("parseAmount", () => {
  it("parses whole and decimal amounts into minor units", () => {
    expect(parseAmount("120", "USD")).toBe(12000);
    expect(parseAmount("120.5", "USD")).toBe(12050);
    expect(parseAmount("120,50", "NOK")).toBe(12050);
    expect(parseAmount("1 200", "NOK")).toBe(120000);
  });

  it("treats an empty field as zero", () => {
    expect(parseAmount("", "USD")).toBe(0);
  });

  it("respects currencies without decimals", () => {
    expect(fractionDigits("JPY")).toBe(0);
    expect(parseAmount("500", "JPY")).toBe(500);
    expect(parseAmount("500.5", "JPY")).toBeNull();
  });

  it("rejects negatives, letters and too many decimals", () => {
    expect(parseAmount("-5", "USD")).toBeNull();
    expect(parseAmount("abc", "USD")).toBeNull();
    expect(parseAmount("1.234", "USD")).toBeNull();
  });
});

describe("formatMoney", () => {
  it("drops decimals for whole amounts", () => {
    expect(formatMoney(12000, "USD")).toBe("$120");
    expect(formatMoney(12050, "USD")).toBe("$120.50");
  });

  it("shows signs when asked", () => {
    expect(formatMoney(4500, "USD", { signed: true })).toBe("+$45");
    expect(formatMoney(-4500, "USD", { signed: true })).toBe("−$45");
    expect(formatMoney(0, "USD", { signed: true })).toBe("$0");
  });
});

describe("toInputValue", () => {
  it("round-trips through parseAmount", () => {
    for (const minor of [0, 500, 12050, 100000]) {
      expect(parseAmount(toInputValue(minor, "USD"), "USD")).toBe(minor);
    }
  });
});
