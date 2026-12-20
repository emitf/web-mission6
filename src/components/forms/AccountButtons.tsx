"use client";
// The buttons that open the account forms. They're client components because
// they pass a function (the form) to DialogButton, and a Server Component
// can't pass functions. The pages give them only plain data (accounts as JSON).
import Icon from "@/components/ui/Icon";
import { AddAccountForm, EditAccountForm, type EditableAccount } from "./AccountForms";
import BalancesForm, { type BalanceRow } from "./BalancesForm";
import DialogButton from "./DialogButton";

export function AddAccountButton({ variant = "secondary" }: { variant?: "primary" | "secondary" }) {
  return (
    <DialogButton
      title="New account"
      variant={variant}
      label={
        <>
          <Icon name="plus" className="size-4" />
          Add account
        </>
      }
      form={(done) => <AddAccountForm onDone={done} />}
    />
  );
}

export function EditAccountButton({ account }: { account: EditableAccount }) {
  return (
    <DialogButton
      title="Edit account"
      variant="secondary"
      label="Edit"
      form={(done) => <EditAccountForm account={account} onDone={done} />}
    />
  );
}

export function UpdateBalancesButton({ accounts }: { accounts: BalanceRow[] }) {
  return (
    <DialogButton
      title="Update balances"
      label={
        <>
          <Icon name="refresh" className="size-4" />
          Update balances
        </>
      }
      form={(done) => <BalancesForm accounts={accounts} onDone={done} />}
    />
  );
}
