import { describe, expect, it } from "vitest";
import { addMonths, daysBetween, isIsoDate, seasonPhase, todayIn } from "@/lib/dates";

describe("dates", () => {
  it("validates ISO dates strictly", () => {
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("26-2-3")).toBe(false);
  });

  it("finds today in a time zone", () => {
    const lateEveningUtc = new Date("2026-06-30T23:30:00Z");
    expect(todayIn("UTC", lateEveningUtc)).toBe("2026-06-30");
    expect(todayIn("Europe/Oslo", lateEveningUtc)).toBe("2026-07-01");
    expect(todayIn("Not/AZone", lateEveningUtc)).toBe("2026-06-30");
  });

  it("clamps month arithmetic to the end of the month", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-11-15", 3)).toBe("2027-02-15");
  });

  it("classifies season phases with inclusive bounds", () => {
    const season = { startsOn: "2026-01-01", endsOn: "2026-03-31" };
    expect(seasonPhase(season, "2025-12-31")).toBe("upcoming");
    expect(seasonPhase(season, "2026-01-01")).toBe("active");
    expect(seasonPhase(season, "2026-03-31")).toBe("active");
    expect(seasonPhase(season, "2026-04-01")).toBe("ended");
  });

  it("counts days between dates", () => {
    expect(daysBetween("2026-01-01", "2026-01-31")).toBe(30);
  });
});
