// /api/snapshots/[id]
//   DELETE → 204, 404 if it doesn't exist (like M4: delete a day from the history)
import { jsonError } from "@/lib/server/http";
import { deleteSnapshot } from "@/lib/server/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!(await deleteSnapshot(id))) return jsonError(404, "There's no history record with that id");
  return new Response(null, { status: 204 });
}
