// The exchange rate, from the same public API as M4 (Frankfurter, which
// publishes the European Central Bank's rates).
//
// Difference with M4: there the BROWSER asked for the rate. Now the SERVER does,
// and Next.js keeps the answer for an hour (revalidate: 3600), so most requests
// don't call Frankfurter at all. The ECB only publishes new rates once a day.
import "server-only";
import { z } from "zod";

const RATES_URL = "https://api.frankfurter.dev/v1";

// What Frankfurter answers: { amount: 1, base: "USD", date: "2026-12-18", rates: { EUR: 0.9142 } }
const ratesResponseSchema = z.object({
  date: z.iso.date(),
  rates: z.object({ EUR: z.number().positive() }),
});

export type UsdToEur = { rate: number; date: string };

// How many euros 1 dollar is worth. null if Frankfurter can't be reached or
// answers something unexpected: the caller decides what to do without it.
export async function getUsdToEur(): Promise<UsdToEur | null> {
  try {
    const response = await fetch(`${RATES_URL}/latest?base=USD&symbols=EUR`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const data = ratesResponseSchema.parse(await response.json());
    return { rate: data.rates.EUR, date: data.date };
  } catch {
    return null;
  }
}
