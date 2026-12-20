"use client";
// "Update balances": every account on one screen, the main action of a
// balance-first app (from M4). You copy today's numbers in and save them all.
// 'use client': a form with state and events.
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { CURRENCY_INFO } from "@/lib/constants";
import { toCents } from "@/lib/money";
import { balancesFormSchema, type Account } from "@/lib/schemas/account";
import { centsToInput } from "@/lib/schemas/common";
import Button from "@/components/ui/Button";
import { apiRequest } from "./api";
import { FieldError, FormError, formActions, formClasses } from "./Field";
import { useServerMutation } from "./useServerMutation";

export type BalanceRow = Pick<Account, "id" | "slug" | "name" | "type" | "currency" | "balance">;

type Rows = z.output<typeof balancesFormSchema>["accounts"];

// Thrown when some accounts were saved and some weren't
class PartlySavedError extends Error {
  failedIds: string[];
  constructor(message: string, failedIds: string[]) {
    super(message);
    this.failedIds = failedIds;
  }
}

export default function BalancesForm({
  accounts,
  onDone,
}: {
  accounts: BalanceRow[];
  onDone: (message?: string) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof balancesFormSchema>, unknown, z.output<typeof balancesFormSchema>>({
    resolver: zodResolver(balancesFormSchema),
    defaultValues: {
      accounts: accounts.map((account) => ({
        id: account.id,
        type: account.type,
        balance: centsToInput(toCents(account.balance)), // "1057,65"
      })),
    },
  });

  const mutation = useServerMutation(
    // One PATCH per account, one after the other. Saving every account
    // (even unchanged ones) marks them all as "checked today", like M4.
    async (rows: Rows) => {
      const failedIds: string[] = [];
      for (const row of rows) {
        const slug = accounts.find((account) => account.id === row.id)?.slug;
        try {
          await apiRequest(`/api/accounts/${slug}`, "PATCH", { balance: row.balance });
        } catch {
          failedIds.push(row.id);
        }
      }
      if (failedIds.length > 0) {
        const names = accounts.filter((a) => failedIds.includes(a.id)).map((a) => a.name);
        throw new PartlySavedError(
          `${rows.length - failedIds.length} of ${rows.length} saved. ${names.join(", ")} couldn’t be saved. Press Save balances to try again.`,
          failedIds,
        );
      }
    },
    () => onDone("Balances updated"),
  );

  if (accounts.length === 0) {
    return <p className="text-ink-600 dark:text-ink-300">You don’t have any accounts yet. Add one first.</p>;
  }

  const failedIds = (mutation.error as unknown as PartlySavedError | null)?.failedIds ?? [];

  return (
    <form noValidate className={formClasses} onSubmit={handleSubmit((data) => mutation.mutate(data.accounts))}>
      <p className="text-sm text-ink-600 dark:text-ink-300">
        Type what each account shows right now. Saving marks them all as checked today.
      </p>
      <ul className="divide-y divide-ink-100 dark:divide-ink-800">
        {accounts.map((account, index) => {
          const inputId = `balance-${account.id}`;
          const error = errors.accounts?.[index]?.balance;
          return (
            <li key={account.id} className="grid grid-cols-[1fr_9rem] items-center gap-x-4 py-3">
              <label htmlFor={inputId} className="font-semibold">
                {account.name}
                {/* The € / $ next to the box is visual only, so say it for screen readers */}
                <span className="sr-only"> in {CURRENCY_INFO[account.currency].name}</span>
                {failedIds.includes(account.id) && (
                  <span className="block text-sm font-medium text-loss-700 dark:text-loss-400">Couldn’t save</span>
                )}
              </label>
              <span className="flex items-center gap-2">
                <input
                  id={inputId}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  className="w-full rounded-tile border border-ink-200 bg-white px-3 py-2 text-right tabular-nums focus:border-brand-600 focus:outline-2 focus:outline-brand-600/25 aria-invalid:border-loss-700 dark:border-ink-700 dark:bg-ink-950"
                  {...register(`accounts.${index}.balance`)}
                />
                <span aria-hidden="true" className="w-3 text-ink-500">
                  {CURRENCY_INFO[account.currency].symbol}
                </span>
              </span>
              <div className="col-span-2">
                <FieldError id={`${inputId}-error`} error={error} />
              </div>
            </li>
          );
        })}
      </ul>
      <FormError message={mutation.error?.message} />
      <div className={formActions}>
        <Button type="submit" size="md" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save balances"}
        </Button>
      </div>
    </form>
  );
}
