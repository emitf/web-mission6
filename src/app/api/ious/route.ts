// /api/ious
//   GET  → 200 + every IOU. ?status=open or ?status=settled to filter
//          (400 if status is something else)
//   POST → 201 + the new IOU, 400 if the data isn't valid
import { NextResponse, type NextRequest } from "next/server";
import { iouInputSchema } from "@/lib/schemas/iou";
import { jsonError, parseBody } from "@/lib/server/http";
import { createIou, listIous } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  const ious = await listIous();

  if (status === null) return NextResponse.json(ious);
  if (status === "open") return NextResponse.json(ious.filter((iou) => !iou.settled));
  if (status === "settled") return NextResponse.json(ious.filter((iou) => iou.settled));
  return jsonError(400, 'status must be "open" or "settled"');
}

export async function POST(request: Request) {
  const parsed = await parseBody(request, iouInputSchema);
  if (!parsed.ok) return parsed.response;

  const iou = await createIou(parsed.data);
  return NextResponse.json(iou, { status: 201, headers: { Location: `/api/ious/${iou.id}` } });
}
