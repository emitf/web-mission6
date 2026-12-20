// Dates as "YYYY-MM-DD" text, like in M4.
// Plain text is easy to store, to send as JSON and to compare ("2026-11-01" < "2026-12-20").

// Today in the local time zone. ("en-CA" is a locale that formats dates as YYYY-MM-DD.)
export function today(): string {
  return new Date().toLocaleDateString("en-CA");
}

// Reads "2026-12-20" as a LOCAL date. (new Date("2026-12-20") would read it as
// midnight UTC, which is still the 19th in some time zones.)
function localDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// A date `days` after (or before, if negative) another: addDays("2026-12-20", 14)
export function addDays(isoDate: string, days: number): string {
  const date = localDate(isoDate);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-CA");
}

// Whole days from one date to another (positive if `to` is later)
export function daysBetween(from: string, to: string): number {
  return Math.round((localDate(to).getTime() - localDate(from).getTime()) / 86_400_000);
}

// "2026-11-03" → "3 Nov" (read as a local date, not UTC)
export function formatShortDate(isoDate: string): string {
  return localDate(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// "today", "yesterday", "12 days ago"
export function daysAgoText(days: number): string {
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

// "2026-12-20" → "2026-12" (the month a date is in)
export function monthOf(isoDate: string): string {
  return isoDate.slice(0, 7);
}

// "2026-12" → "December 2026"
export function formatMonth(isoMonth: string): string {
  const [year, month] = isoMonth.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

// "2026-12" → "Dec 2026" (for the month filter)
export function formatShortMonth(isoMonth: string): string {
  const [year, month] = isoMonth.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}
