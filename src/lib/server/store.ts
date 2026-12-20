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
import type { Account, AccountInput, AccountPatch } from "@/lib/schemas/account";
import type { Iou, IouInput, IouPatch } from "@/lib/schemas/iou";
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

// Records today's balance in the history: at most one point per day, so
// updating twice on the same day replaces that day's point.
function recordBalance(account: Account, balance: number) {
  const date = today();
  account.balance = balance;
  account.updatedAt = date;
  const last = account.history.at(-1);
  if (last?.date === date) last.balance = balance;
  else account.history.push({ date, balance });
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
    history: [{ date: today(), balance: input.balance }],
  };
  db.accounts.push(account);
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
  if (patch.balance !== undefined) recordBalance(account, patch.balance);
  return { ok: true, data: structuredClone(account) };
}

export async function deleteAccount(slug: string): Promise<boolean> {
  const index = db.accounts.findIndex((a) => a.slug === slug);
  if (index === -1) return false;
  db.accounts.splice(index, 1);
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
