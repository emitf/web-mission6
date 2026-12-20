import { describe, expect, it } from "vitest";
import { formatMoney, fromCents, sumCents, toCents, toDisplayCents } from "./money";

// Intl puts a non-breaking space before the €; this makes it a normal space
const plain = (text: string) => text.replace(/\s/g, " ");

describe("toCents", () => {
  it("doesn't lose a cent to decimal errors", () => {
    // 0.1 + 0.2 is 0.30000000000000004 in JavaScript
    expect(toCents(0.1 + 0.2)).toBe(30);
    expect(toCents(1057.65)).toBe(105765);
  });

  it("rounds to the nearest cent, never down (0.29 * 100 is 28.999999999999996)", () => {
    expect(toCents(0.29)).toBe(29);
    expect(toCents(1.15)).toBe(115);
  });

  it("works with negative balances", () => {
    expect(toCents(-20.5)).toBe(-2050);
  });

  it("and back again", () => {
    expect(fromCents(105765)).toBe(1057.65);
  });
});

describe("formatMoney", () => {
  it("uses the Spanish format: dot for thousands, comma for decimals", () => {
    expect(plain(formatMoney(105765, "EUR"))).toBe("1.057,65 €");
  });

  it("groups thousands even with 4 digits (Spanish leaves 1000 ungrouped by default)", () => {
    expect(plain(formatMoney(120050, "EUR"))).toBe("1.200,50 €");
  });

  it("shows dollars with $", () => {
    expect(plain(formatMoney(17420, "USD"))).toBe("174,20 $");
  });

  it("adds + only when asked and only to positive amounts", () => {
    expect(plain(formatMoney(7105, "EUR", { sign: true }))).toBe("+71,05 €");
    expect(plain(formatMoney(-1735, "EUR", { sign: true }))).toBe("-17,35 €");
    expect(plain(formatMoney(0, "EUR", { sign: true }))).toBe("0,00 €");
  });
});

describe("toDisplayCents", () => {
  it("doesn't convert money already in the display currency", () => {
    expect(toDisplayCents(1000, "EUR", "EUR", null)).toBe(1000);
  });

  it("converts with the rate and rounds to a whole cent", () => {
    expect(toDisplayCents(17420, "USD", "EUR", 0.9342)).toBe(16274);
  });

  it("gives null (unknown) when the rate is missing, never a wrong number", () => {
    expect(toDisplayCents(17420, "USD", "EUR", null)).toBeNull();
  });
});

describe("sumCents", () => {
  it("adds the amounts", () => {
    expect(sumCents([100, -50, 25])).toBe(75);
  });

  it("is 0 for an empty list", () => {
    expect(sumCents([])).toBe(0);
  });

  it("is unknown if any amount is unknown, so a total is never silently too low", () => {
    expect(sumCents([100, null, 25])).toBeNull();
  });
});
