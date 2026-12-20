// /api/ious/[id]
//   GET    → 200 + the IOU, 404 if it doesn't exist
//   PATCH  → 200 + the changed IOU. Change any field, or mark it as paid
//            with { "settled": true }. 400 invalid data, 404 doesn't exist
//   DELETE → 204, 404 if it doesn't exist
import { NextResponse } from "next/server";
import { breaksDateRule, iouPatchSchema } from "@/lib/schemas/iou";
import { jsonError, parseBody } from "@/lib/server/http";
import { deleteIou, getIou, updateIou } from "@/lib/server/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const notFound = () => jsonError(404, "There's no IOU with that id");

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const iou = await getIou(id);
  if (!iou) return notFound();
  return NextResponse.json(iou);
}

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  // First: does it exist? (404) Then: is the data valid? (400)
  const current = await getIou(id);
  if (!current) return notFound();

  const parsed = await parseBody(request, iouPatchSchema);
  if (!parsed.ok) return parsed.response;

  // Checked on the IOU as it will be: the patch may change only one of the two dates
  if (breaksDateRule({ ...current, ...parsed.data })) {
    const message = "The due date can't be before the date you lent it";
    return jsonError(400, message, { dueDate: [message] });
  }

  const result = await updateIou(id, parsed.data);
  if (!result.ok) return notFound();
  return NextResponse.json(result.data);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!(await deleteIou(id))) return notFound();
  return new Response(null, { status: 204 });
}
