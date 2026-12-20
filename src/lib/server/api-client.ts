// How the PAGES get their data: they ask my own API (the Route Handlers in
// src/app/api), on the server, instead of reading the store directly.
//
// Why: on Vercel, the pages and the API can run as separate copies of the
// server, and each copy has its own memory. If a page read store.ts, it could
// miss an account the API just saved in ITS memory. Asking the API means
// there's only one place the data lives. (Found in a friend's M6 project.)
import "server-only";
import { headers } from "next/headers";
import type { Account } from "@/lib/schemas/account";
import type { Iou } from "@/lib/schemas/iou";
import type { Snapshot } from "@/lib/schemas/snapshot";

// On the server, fetch needs the full address (http://localhost:3000/api/...).
// I take it from the request the browser made, so it's right on my computer
// and on Vercel without any setting.
async function apiUrl(path: string) {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}/api${path}`;
}

// no-store: always ask again, the data changes every time a form is saved.
// If the API fails, this throws, and error.tsx shows "Something went wrong".
async function getJson<T>(path: string): Promise<T | null> {
  const response = await fetch(await apiUrl(path), { cache: "no-store" });
  if (response.status === 404) return null; // the page decides to show its 404
  if (!response.ok) throw new Error(`My API answered ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

// A list should never be 404; if it is, that's an error too
async function getList<T>(path: string): Promise<T[]> {
  const list = await getJson<T[]>(path);
  if (list === null) throw new Error(`My API answered 404 for ${path}`);
  return list;
}

export const fetchAccounts = () => getList<Account>("/accounts");
export const fetchIous = () => getList<Iou>("/ious");
export const fetchSnapshots = () => getList<Snapshot>("/snapshots");

// null = that account doesn't exist
export const fetchAccount = (slug: string) => getJson<Account>(`/accounts/${encodeURIComponent(slug)}`);
