// Reads ?currency=EUR / ?currency=USD from the URL. Anything else (or nothing) → euros.
import { currencySchema, type Currency } from "@/lib/schemas/common";

export function parseCurrency(value: string | string[] | undefined): Currency {
  const result = currencySchema.safeParse(value);
  return result.success ? result.data : "EUR";
}
