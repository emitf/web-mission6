// When the API answers 400 or 409 with { fields: { name: ["…"] } }, show each
// message under its own input, like Zod's own errors. Returns true if it did.
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "./api";

export function applyServerErrors<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  knownFields: string[],
): boolean {
  const fields = Object.entries(error.fields ?? {}).filter(([field]) => knownFields.includes(field));
  for (const [field, messages] of fields) {
    setError(field as Path<T>, { type: "server", message: messages[0] }, { shouldFocus: true });
  }
  return fields.length > 0;
}
