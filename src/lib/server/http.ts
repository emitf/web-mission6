// Small helpers so every Route Handler answers errors the same way:
// a real HTTP status code + a JSON body { error, fields? }.
// (Never "200 with an error inside": then response.ok would be useless.)
import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";

export function jsonError(status: number, error: string, fields?: Record<string, string[]>) {
  return NextResponse.json(fields ? { error, fields } : { error }, { status });
}

// 400 with what's wrong in each field, e.g. { balance: ["Only bank accounts can be negative"] }
export function invalidData(error: z.ZodError) {
  const { formErrors, fieldErrors } = z.flattenError(error);
  const fields = fieldErrors as Record<string, string[]>;
  const hasFields = Object.keys(fields).length > 0;
  return jsonError(400, formErrors[0] ?? "Some fields are not valid", hasFields ? fields : undefined);
}

// Reads the JSON body of a request. If it isn't valid JSON (or there's no body),
// it gives back a ready 400 response instead of throwing (which would be a 500).
export async function readJson(
  request: Request,
): Promise<{ ok: true; body: unknown } | { ok: false; response: NextResponse }> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false, response: jsonError(400, "The request body must be valid JSON") };
  }
}

// Reads the JSON body AND checks it with a Zod schema in one step
export async function parseBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const json = await readJson(request);
  if (!json.ok) return json;
  const result = schema.safeParse(json.body);
  if (!result.success) return { ok: false, response: invalidData(result.error) };
  return { ok: true, data: result.data };
}
