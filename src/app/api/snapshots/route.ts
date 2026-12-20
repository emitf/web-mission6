// /api/snapshots
//   GET → 200 + the history (one "photo" of all accounts per day), oldest first
//
// There's no POST: snapshots aren't sent by the app. The server takes one by
// itself every time a balance changes (see recordSnapshot in the store).
import { NextResponse } from "next/server";
import { listSnapshots } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await listSnapshots());
}
