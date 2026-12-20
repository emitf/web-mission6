// The "database": the accounts and IOUs, kept in the server's memory.
//
// - import "server-only": if a client component ever imports this file by
//   mistake, the build fails, so the data code can never end up in the browser.
// - It lives in globalThis instead of a normal module variable because in
//   development Next.js re-runs modules when you save a file, and a module
//   variable would be reset to the example data every time.
// - Known limitation (also in the README): memory is not a real database. The
//   data goes back to the example data when the server restarts, and on Vercel
//   (serverless) different requests can land on different instances, each with
//   its own copy. For a real app this file would talk to a database instead;
//   nothing else in the app would need to change.
//
// The functions are async, like real database calls, and return COPIES
// (structuredClone), so code outside can't change the stored data by accident.
import "server-only";
import { today } from "@/lib/dates";
import { fromCents, toCents } from "@/lib/money";
import type { Account, AccountInput, AccountPatch } from "@/lib/schemas/account";
import type { Currency } from "@/lib/schemas/common";
import type { Iou, IouInput, IouPatch } from "@/lib/schemas/iou";
import type { Snapshot } from "@/lib/schemas/snapshot";
import { getUsdToEur } from "./rates";
import { createSeed, type Db } from "./seed";

const globalForDb = globalThis as typeof globalThis & { clearCountDb?: Db };
const db: Db = (globalForDb.clearCountDb ??= createSeed());

// The result of a change: the new data, or why it couldn't be done
type Result<T> = { ok: true; data: T } | { ok: false; reason: "not-found" | "name-taken" };

// ---------- Helpers ----------

// "Wallet (euros)" → "wallet-euros", "Caja Rural Ñ" → "caja-rural-n"
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // remove accents (é → e, ñ → n)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// A slug nobody else has: "savings", then "savings-2", "savings-3"…
function uniqueSlug(name: string): string {
  const base = slugify(name) || "account";
  let slug = base;
  for (let n = 2; db.accounts.some((account) => account.slug === slug); n++) slug = `${base}-${n}`;
  return slug;
}

// Names are compared without caring about capitals or spaces: "BBVA" = " bbva "
function nameTaken(name: string, exceptId?: string) {
  const wanted = name.trim().toLowerCase();
  return db.accounts.some(
    (account) => account.id !== exceptId && account.name.trim().toLowerCase() === wanted,
  );
}

// ---------- Snapshots (the history) ----------

// Takes today's "photo" of all my accounts, like M4's useRecordSnapshot.
// Called after every change that moves the total: a new account, a new
// balance, or a deleted account.
// At most one per day: if today's photo already exists, it's replaced with the
// latest numbers (M4 did a POST the first time and a PATCH after that).
async function recordSnapshot() {
  const cents = (currency: Currency) =>
    db.accounts
      .filter((account) => account.currency === currency)
      .reduce((sum, account) => sum + toCents(account.balance), 0);
  const eur = cents("EUR");
  const usd = cents("USD");

  // The rate is needed to show the euros in dollars and the dollars in euros,
  // so it's only skipped when every account is at 0.
  // If the rate service is down, those totals stay unknown (null) for today.
  const usdToEur = eur !== 0 || usd !== 0 ? (await getUsdToEur())?.rate : undefined;

  const totals: Snapshot["totals"] = {
    EUR: usd === 0 ? fromCents(eur) : usdToEur ? fromCents(eur + Math.round(usd * usdToEur)) : null,
    USD: eur === 0 ? fromCents(usd) : usdToEur ? fromCents(usd + Math.round(eur / usdToEur)) : null,
  };
  const accounts = db.accounts.map((account) => ({
    accountId: account.id,
    name: account.name,
    currency: account.currency,
    balance: account.balance,
  }));

  const date = today();
  const existing = db.snapshots.find((snapshot) => snapshot.date === date);
  if (existing) Object.assign(existing, { accounts, totals });
  else db.snapshots.push({ id: crypto.randomUUID(), date, accounts, totals });
}

export async function listSnapshots(): Promise<Snapshot[]> {
  return structuredClone(db.snapshots); // oldest first
}

// One account's balance over time, taken from the snapshots (oldest first).
// Only the days the account appears in: before it existed it isn't in them.
export async function getAccountHistory(accountId: string): Promise<{ date: string; balance: number }[]> {
  return db.snapshots.flatMap((snapshot) => {
    const entry = snapshot.accounts.find((account) => account.accountId === accountId);
    return entry ? [{ date: snapshot.date, balance: entry.balance }] : [];
  });
}

// Like M4's History: you can delete a record you don't want in the chart
export async function deleteSnapshot(id: string): Promise<boolean> {
  const index = db.snapshots.findIndex((s) => s.id === id);
  if (index === -1) return false;
  db.snapshots.splice(index, 1);
  return true;
}

// ---------- Accounts ----------

export async function listAccounts(): Promise<Account[]> {
  return structuredClone(db.accounts);
}

export async function getAccount(slug: string): Promise<Account | null> {
  const account = db.accounts.find((a) => a.slug === slug);
  return account ? structuredClone(account) : null;
}

export async function createAccount(input: AccountInput): Promise<Result<Account>> {
  if (nameTaken(input.name)) return { ok: false, reason: "name-taken" };

  const account: Account = {
    id: crypto.randomUUID(),
    slug: uniqueSlug(input.name),
    name: input.name,
    type: input.type,
    currency: input.currency,
    balance: input.balance,
    updatedAt: today(),
  };
  db.accounts.push(account);
  await recordSnapshot();
  return { ok: true, data: structuredClone(account) };
}

// The slug does NOT change when you rename an account, so links keep working.
export async function updateAccount(slug: string, patch: AccountPatch): Promise<Result<Account>> {
  const account = db.accounts.find((a) => a.slug === slug);
  if (!account) return { ok: false, reason: "not-found" };
  if (patch.name !== undefined && nameTaken(patch.name, account.id)) {
    return { ok: false, reason: "name-taken" };
  }

  if (patch.name !== undefined) account.name = patch.name;
  if (patch.type !== undefined) account.type = patch.type;
  if (patch.balance !== undefined) {
    account.balance = patch.balance;
    account.updatedAt = today(); // the day you last confirmed the balance
    await recordSnapshot();
  }
  return { ok: true, data: structuredClone(account) };
}

export async function deleteAccount(slug: string): Promise<boolean> {
  const index = db.accounts.findIndex((a) => a.slug === slug);
  if (index === -1) return false;
  db.accounts.splice(index, 1);
  await recordSnapshot();
  return true;
}

// ---------- IOUs ----------

export async function listIous(): Promise<Iou[]> {
  return structuredClone(db.ious);
}

export async function getIou(id: string): Promise<Iou | null> {
  const iou = db.ious.find((i) => i.id === id);
  return iou ? structuredClone(iou) : null;
}

export async function createIou(input: IouInput): Promise<Iou> {
  const iou: Iou = { ...input, id: crypto.randomUUID(), settled: false, settledAt: null };
  db.ious.push(iou);
  return structuredClone(iou);
}

export async function updateIou(id: string, patch: IouPatch): Promise<Result<Iou>> {
  const iou = db.ious.find((i) => i.id === id);
  if (!iou) return { ok: false, reason: "not-found" };

  const { settled, ...fields } = patch;
  Object.assign(iou, fields);
  // Remember the day it was paid; marking it as not paid clears that day
  if (settled !== undefined && settled !== iou.settled) {
    iou.settled = settled;
    iou.settledAt = settled ? today() : null;
  }
  return { ok: true, data: structuredClone(iou) };
}

export async function deleteIou(id: string): Promise<boolean> {
  const index = db.ious.findIndex((i) => i.id === id);
  if (index === -1) return false;
  db.ious.splice(index, 1);
  return true;
}
