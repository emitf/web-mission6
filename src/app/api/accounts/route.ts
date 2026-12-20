// /api/accounts
//   GET  → 200 + the list of accounts
//   POST → 201 + the new account (and a Location header with its URL)
//          400 if the data isn't valid, 409 if the name is already used
//
// Used from the app itself: the "Add account" form (stage 4) sends its POST here.
import { NextResponse } from "next/server";
import { accountInputSchema } from "@/lib/schemas/account";
import { jsonError, parseBody } from "@/lib/server/http";
import { createAccount, listAccounts } from "@/lib/server/store";

// Without this, Next.js would run GET once at BUILD time (it doesn't read the
// request, so it looks static) and always answer with that frozen list.
// The accounts change, so the answer must be worked out on every request.
export const dynamic = "force-dynamic";

// 409 Conflict: the data is valid, but it clashes with an account that already exists
const NAME_TAKEN = "You already have an account with this name";
const nameTaken = () => jsonError(409, NAME_TAKEN, { name: [NAME_TAKEN] });

export async function GET() {
  return NextResponse.json(await listAccounts());
}

export async function POST(request: Request) {
  const parsed = await parseBody(request, accountInputSchema);
  if (!parsed.ok) return parsed.response;

  const result = await createAccount(parsed.data);
  if (!result.ok) return nameTaken();

  return NextResponse.json(result.data, {
    status: 201,
    headers: { Location: `/api/accounts/${result.data.slug}` },
  });
}
