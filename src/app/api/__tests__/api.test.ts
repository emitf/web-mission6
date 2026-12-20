// @vitest-environment node
// The Route Handlers, called directly with real Request objects: the same
// methods and status codes the forms (and curl) get.
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Each test starts with the example data again: the store keeps its data in
// globalThis, so it's deleted and the modules are loaded fresh.
let accounts: typeof import("../accounts/route");
let account: typeof import("../accounts/[slug]/route");
let ious: typeof import("../ious/route");
let iou: typeof import("../ious/[id]/route");
let snapshots: typeof import("../snapshots/route");

beforeEach(async () => {
  delete (globalThis as { clearCountDb?: unknown }).clearCountDb;
  vi.resetModules();
  // The exchange rate service, so the tests don't depend on the internet
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ amount: 1, base: "USD", date: "2026-12-18", rates: { EUR: 0.9 } })),
  );
  accounts = await import("../accounts/route");
  account = await import("../accounts/[slug]/route");
  ious = await import("../ious/route");
  iou = await import("../ious/[id]/route");
  snapshots = await import("../snapshots/route");
});

const json = (method: string, body: unknown) =>
  new Request("http://localhost/api", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const slug = (value: string) => ({ params: Promise.resolve({ slug: value }) });

const newAccount = { name: "Travel fund", type: "savings", currency: "USD", balance: 300 };

// Regression test for a bug from M4: with only euro accounts, the day's total
// in DOLLARS was empty (null), because the rate was only fetched when there
// were dollar accounts. Euros still need the rate to be shown in dollars.
describe("regression: the dollar total with only euro accounts", () => {
  it("is worked out, not left empty", async () => {
    await account.DELETE(new Request("http://localhost"), slug("cash-usd")); // now only euros are left

    const today = (await (await snapshots.GET()).json()).at(-1);
    expect(today.totals.USD).not.toBeNull();
    // 1 $ = 0.9 € in the fake rate, so the dollars are the euros / 0.9
    expect(today.totals.USD).toBeCloseTo(today.totals.EUR / 0.9, 2);
  });
});

describe("POST /api/accounts", () => {
  it("201, the new account, and where to find it (Location)", async () => {
    const response = await accounts.POST(json("POST", newAccount));
    expect(response.status).toBe(201);
    expect(response.headers.get("Location")).toBe("/api/accounts/travel-fund");
    expect(await response.json()).toMatchObject({ slug: "travel-fund", balance: 300 });
  });

  it("then it's in the list", async () => {
    await accounts.POST(json("POST", newAccount));
    const list = await (await accounts.GET()).json();
    expect(list.map((a: { slug: string }) => a.slug)).toContain("travel-fund");
  });

  it("409 if the name is already used, even with other capitals and spaces", async () => {
    const response = await accounts.POST(json("POST", { ...newAccount, name: "  SAVINGS " }));
    expect(response.status).toBe(409);
    expect((await response.json()).fields).toHaveProperty("name");
  });

  it("400 with a message per field when the data is wrong", async () => {
    const response = await accounts.POST(json("POST", { ...newAccount, type: "cash", balance: -5 }));
    expect(response.status).toBe(400);
    expect((await response.json()).fields.balance).toEqual(["Only bank accounts can be negative"]);
  });

  it("400 when the body isn't JSON at all", async () => {
    const broken = new Request("http://localhost/api", { method: "POST", body: "{not json" });
    expect((await accounts.POST(broken)).status).toBe(400);
  });
});

describe("/api/accounts/[slug]", () => {
  it("GET: 404 for an account that doesn't exist", async () => {
    expect((await account.GET(new Request("http://localhost"), slug("nope"))).status).toBe(404);
  });

  it("PATCH: 404 comes before checking the data", async () => {
    const response = await account.PATCH(json("PATCH", { balance: "not a number" }), slug("nope"));
    expect(response.status).toBe(404);
  });

  it("PATCH: turning a negative bank account into savings is refused", async () => {
    await account.PATCH(json("PATCH", { balance: -20 }), slug("main-bank"));
    const response = await account.PATCH(json("PATCH", { type: "savings" }), slug("main-bank"));
    expect(response.status).toBe(400);
  });

  it("PATCH: a new balance saves today's record in the history", async () => {
    await account.PATCH(json("PATCH", { balance: 2000 }), slug("main-bank"));
    const history = await (await snapshots.GET()).json();
    const last = history.at(-1);
    expect(last.accounts.find((a: { name: string }) => a.name === "Main bank").balance).toBe(2000);
  });

  it("PATCH twice on the same day keeps ONE record for that day", async () => {
    const before = (await (await snapshots.GET()).json()).length;
    await account.PATCH(json("PATCH", { balance: 1 }), slug("main-bank"));
    await account.PATCH(json("PATCH", { balance: 2 }), slug("main-bank"));
    const after = (await (await snapshots.GET()).json()).length;
    expect(after).toBe(before + 1);
  });

  it("DELETE: 204, then the account is gone (404)", async () => {
    const deleted = await account.DELETE(new Request("http://localhost"), slug("savings"));
    expect(deleted.status).toBe(204);
    expect((await account.GET(new Request("http://localhost"), slug("savings"))).status).toBe(404);
  });
});

// GET /api/ious reads request.nextUrl, which only NextRequest has
describe("GET /api/ious", () => {
  const get = (query: string) => ious.GET(new NextRequest(`http://localhost/api/ious${query}`));

  const ids = async (query: string) => (await (await get(query)).json()).map((item: { id: string }) => item.id);

  it("marking an IOU as paid moves it from ?status=open to ?status=settled", async () => {
    const response = await iou.PATCH(json("PATCH", { settled: true }), { params: Promise.resolve({ id: "iou-1" }) });
    expect(response.status).toBe(200);
    expect((await response.json()).settledAt).toBeTruthy(); // the day it was paid

    expect(await ids("?status=settled")).toEqual(["iou-1"]);
    expect(await ids("?status=open")).not.toContain("iou-1");
  });

  it("400 for a status that doesn't exist", async () => {
    expect((await get("?status=maybe")).status).toBe(400);
  });
});
