// /api/accounts/[slug]   (e.g. /api/accounts/main-bank)
//   GET    → 200 + the account, 404 if it doesn't exist
//   PATCH  → 200 + the changed account (send only what changes: name, type, balance)
//            400 invalid data, 404 doesn't exist, 409 name already used
//   DELETE → 204 (no content), 404 if it doesn't exist
import { NextResponse } from "next/server";
import { NOT_NEGATIVE_MESSAGE, accountPatchSchema, breaksNegativeRule } from "@/lib/schemas/account";
import { jsonError, parseBody } from "@/lib/server/http";
import { deleteAccount, getAccount, updateAccount } from "@/lib/server/store";

export const dynamic = "force-dynamic";

// 409 Conflict: the data is valid, but it clashes with an account that already exists
const NAME_TAKEN = "You already have an account with this name";
const nameTaken = () => jsonError(409, NAME_TAKEN, { name: [NAME_TAKEN] });

// In Next.js 15+ params is a Promise: it has to be awaited (as in pages)
type Context = { params: Promise<{ slug: string }> };

const notFound = () => jsonError(404, "There's no account with that name");

export async function GET(_request: Request, { params }: Context) {
  const { slug } = await params;
  const account = await getAccount(slug);
  if (!account) return notFound();
  return NextResponse.json(account);
}

export async function PATCH(request: Request, { params }: Context) {
  const { slug } = await params;
  // First: does it exist? (404) Then: is the data valid? (400)
  const current = await getAccount(slug);
  if (!current) return notFound();

  const parsed = await parseBody(request, accountPatchSchema);
  if (!parsed.ok) return parsed.response;

  // The rule is checked on the account as it WILL be after the change:
  // e.g. turning a bank account at -20 € into "savings" isn't allowed either.
  if (breaksNegativeRule({ ...current, ...parsed.data })) {
    return jsonError(400, NOT_NEGATIVE_MESSAGE, { balance: [NOT_NEGATIVE_MESSAGE] });
  }

  const result = await updateAccount(slug, parsed.data);
  if (!result.ok) return result.reason === "not-found" ? notFound() : nameTaken();
  return NextResponse.json(result.data);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { slug } = await params;
  if (!(await deleteAccount(slug))) return notFound();
  // 204 No Content: it worked and there's nothing to send back
  return new Response(null, { status: 204 });
}
