import { describe, expect, it } from "vitest";
import type { Snapshot } from "@/lib/schemas/snapshot";
import { accountHistory, monthsWithRecords, toRecords } from "./history";

// A snapshot with only what these tests need
function snapshot(id: string, date: string, eur: number | null, accounts: Snapshot["accounts"] = []): Snapshot {
  return { id, date, accounts, totals: { EUR: eur, USD: null } };
}

const history = [
  snapshot("a", "2026-11-21", 3242.4),
  snapshot("b", "2026-11-28", 3389.6),
  snapshot("c", "2026-12-05", 3372.25),
  snapshot("d", "2026-12-12", 3593.41),
];

describe("toRecords", () => {
  it("gives each record its change since the one before", () => {
    const records = toRecords(history, "EUR");
    expect(records.map((record) => record.change)).toEqual([null, 14720, -1735, 22116]);
  });

  it("compares the first day of a month with the last day of the month before", () => {
    // 5 Dec is compared with 28 Nov, even when only December is shown
    const firstOfDecember = toRecords(history, "EUR").find((record) => record.date === "2026-12-05");
    expect(firstOfDecember?.change).toBe(337225 - 338960);
  });

  it("leaves the change unknown next to a day with no total (no exchange rate that day)", () => {
    const records = toRecords([snapshot("a", "2026-12-01", 10), snapshot("b", "2026-12-02", null), snapshot("c", "2026-12-03", 30)], "EUR");
    expect(records.map((record) => record.change)).toEqual([null, null, null]);
  });

  it("uses the total of the chosen currency", () => {
    expect(toRecords(history, "USD")[0].cents).toBeNull(); // these test snapshots have no USD total
  });
});

describe("monthsWithRecords", () => {
  it("lists each month once, newest first", () => {
    expect(monthsWithRecords(toRecords(history, "EUR"))).toEqual(["2026-12", "2026-11"]);
  });

  it("adds a new month by itself when a record from that month appears", () => {
    const withJanuary = [...history, snapshot("e", "2027-01-02", 3600)];
    expect(monthsWithRecords(toRecords(withJanuary, "EUR"))).toEqual(["2027-01", "2026-12", "2026-11"]);
  });

  it("is empty when there's no history", () => {
    expect(monthsWithRecords([])).toEqual([]);
  });
});

describe("accountHistory", () => {
  it("only has the days the account existed", () => {
    const wallet = { accountId: "w", name: "Wallet", currency: "EUR" as const, balance: 40 };
    const snapshots = [snapshot("a", "2026-12-01", 0), snapshot("b", "2026-12-02", 40, [wallet])];
    expect(accountHistory(snapshots, "w")).toEqual([{ date: "2026-12-02", balance: 40 }]);
  });
});
