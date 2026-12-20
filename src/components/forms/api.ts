// How the forms call my own API (/api/...), like M4's services/http.js.
// If the server answers an error (400, 404, 409…), this throws an ApiError
// with the message and, if there are any, the errors of each field, so the
// form can show them under the right input.

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string[]>;

  constructor(status: number, message: string, fields?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function apiRequest<T = unknown>(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Can’t reach the server. Check your connection and try again.");
  }

  if (response.status === 204) return undefined as T; // deleted: nothing to read
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? `Something went wrong (${response.status}).`, data?.fields);
  }
  return data as T;
}
