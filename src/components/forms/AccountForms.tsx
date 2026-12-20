"use client";
// The account forms: add one, and edit (or delete) one.
// 'use client': forms need state (what you type, the errors) and events (onSubmit).
//
// React Hook Form + the SAME Zod rules the API uses (src/lib/schemas), so the
// messages are the same here and in the API. The form checks first so you see
// the error at once; the API checks again, because anyone can call it.
// If the API still says no (e.g. 409, the name is already used), its message
// is shown under the right field too.
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { ACCOUNT_TYPE_LABELS, CURRENCY_INFO } from "@/lib/constants";
import { toCents } from "@/lib/money";
import {
  ACCOUNT_TYPES,
  accountEditFormSchema,
  accountFormSchema,
  type Account,
  type AccountPatch,
} from "@/lib/schemas/account";
import { CURRENCIES, centsToInput } from "@/lib/schemas/common";
import Button from "@/components/ui/Button";
import { apiRequest } from "./api";
import { applyServerErrors } from "./applyServerErrors";
import ConfirmDelete from "./ConfirmDelete";
import { ChoiceField, FormError, TextField, formActions, formClasses } from "./Field";
import { useServerMutation } from "./useServerMutation";

// The radio options, built from the allowed values (schemas) + their labels (constants)
const TYPE_OPTIONS = ACCOUNT_TYPES.map((type) => ({ value: type, label: ACCOUNT_TYPE_LABELS[type] }));
const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({ value: currency, label: CURRENCY_INFO[currency].label }));

// Only what the edit form needs from an account (plain data: it comes from a Server Component)
export type EditableAccount = Pick<Account, "slug" | "name" | "type" | "currency" | "balance">;

// ---------- Add account ----------

export function AddAccountForm({ onDone }: { onDone: (message?: string) => void }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.input<typeof accountFormSchema>, unknown, z.output<typeof accountFormSchema>>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: { name: "", type: "bank", currency: "EUR", balance: "" },
  });

  const mutation = useServerMutation(
    (data: z.output<typeof accountFormSchema>) => apiRequest<Account>("/api/accounts", "POST", data),
    () => onDone("Account added"),
  );

  return (
    // noValidate: the browser's own checks are off, Zod is in charge of every message
    <form
      noValidate
      className={formClasses}
      onSubmit={handleSubmit((data) =>
        mutation.mutate(data, { onError: (error) => applyServerErrors(error, setError, ["name", "balance"]) }),
      )}
    >
      <TextField id="account-name" label="Name" placeholder="e.g. BBVA, Revolut, Wallet" error={errors.name} {...register("name")} />
      <ChoiceField id="account-type" legend="Type" options={TYPE_OPTIONS} error={errors.type} registration={register("type")} />
      <ChoiceField id="account-currency" legend="Currency" options={CURRENCY_OPTIONS} error={errors.currency} registration={register("currency")} />
      <TextField
        id="account-balance"
        label="Current balance"
        hint="What your bank app or wallet shows right now."
        inputMode="decimal"
        placeholder="0,00"
        error={errors.balance}
        {...register("balance")}
      />
      {/* Errors that aren't about one field (e.g. the server can't be reached) */}
      <FormError message={mutation.isError && !mutation.error.fields ? mutation.error.message : undefined} />
      <div className={formActions}>
        {/* Clickable until submit (so it can explain what's missing);
            disabled only WHILE sending, to avoid sending twice */}
        <Button type="submit" size="md" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Add account"}
        </Button>
      </div>
    </form>
  );
}

// ---------- Edit / delete account ----------

export function EditAccountForm({
  account,
  onDone,
}: {
  account: EditableAccount;
  onDone: (message?: string) => void;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, dirtyFields },
  } = useForm<z.input<typeof accountEditFormSchema>, unknown, z.output<typeof accountEditFormSchema>>({
    resolver: zodResolver(accountEditFormSchema),
    defaultValues: {
      name: account.name,
      type: account.type,
      balance: centsToInput(toCents(account.balance)), // shown Spanish-style: "1057,65"
    },
  });

  const url = `/api/accounts/${account.slug}`;

  const saveMutation = useServerMutation(
    (changes: AccountPatch) => apiRequest<Account>(url, "PATCH", changes),
    () => onDone("Changes saved"),
  );

  // Deleted: this page doesn't exist any more, so go back to the list
  const deleteMutation = useServerMutation(
    () => apiRequest(url, "DELETE"),
    () => {
      onDone();
      router.push("/accounts");
    },
  );

  function save(data: z.output<typeof accountEditFormSchema>) {
    // Send only what changed. A balance that wasn't touched isn't sent, so the
    // account doesn't count as "checked today" and no snapshot is taken.
    const changes: AccountPatch = {};
    if (dirtyFields.name) changes.name = data.name;
    if (dirtyFields.type) changes.type = data.type;
    if (dirtyFields.balance) changes.balance = data.balance;
    if (Object.keys(changes).length === 0) return onDone(); // nothing to save

    saveMutation.mutate(changes, {
      onError: (error) => applyServerErrors(error, setError, ["name", "type", "balance"]),
    });
  }

  const failed = saveMutation.isError && !saveMutation.error.fields ? saveMutation.error : deleteMutation.error;

  return (
    <form noValidate className={formClasses} onSubmit={handleSubmit(save)}>
      {/* Balance-first: the number you came to change goes on top, already selected */}
      <TextField
        id="account-balance"
        label={`Current balance (${CURRENCY_INFO[account.currency].symbol})`}
        hint="What your bank app or wallet shows right now."
        inputMode="decimal"
        data-autofocus=""
        error={errors.balance}
        {...register("balance")}
      />
      <TextField id="account-name" label="Name" error={errors.name} {...register("name")} />
      <ChoiceField id="account-type" legend="Type" options={TYPE_OPTIONS} error={errors.type} registration={register("type")} />
      <p className="text-sm text-ink-500 dark:text-ink-400">
        The currency can’t be changed: the history of this account is in{" "}
        {CURRENCY_INFO[account.currency].name}.
      </p>
      <FormError message={failed?.message} />
      <div className={`${formActions} justify-between`}>
        <ConfirmDelete
          question={`Delete “${account.name}”? This can’t be undone.`}
          onConfirm={() => deleteMutation.mutate(undefined)}
          isPending={deleteMutation.isPending}
        >
          Delete account
        </ConfirmDelete>
        <Button type="submit" size="md" disabled={saveMutation.isPending || deleteMutation.isPending}>
          {saveMutation.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
