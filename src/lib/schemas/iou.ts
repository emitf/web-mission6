// IOUs: money a friend owes me, or money I owe a friend (from M4).
import { z } from "zod";
import {
  amountSchema,
  currencySchema,
  formNumber,
  isoDateSchema,
  onlyNeeds,
  pastDateSchema,
} from "./common";

export const IOU_DIRECTIONS = ["owedToMe", "iOwe"] as const;
export type IouDirection = (typeof IOU_DIRECTIONS)[number];

const iouFields = {
  person: z
    .string({ error: "Write who it is" })
    .trim()
    .min(2, "Write at least 2 characters of their name")
    .max(40, "Keep the name under 40 characters"),
  direction: z.enum(IOU_DIRECTIONS, { error: "Say who owes whom" }),
  amount: amountSchema,
  currency: currencySchema,
  dateLent: pastDateSchema,
  // The due date is usually in the future, so it only has to be a real date
  dueDate: isoDateSchema,
  note: z.string().trim().max(80, "Keep the note under 80 characters").optional(),
};

// You can't be paid back before you lent the money
const dueAfterLent = (iou: { dateLent: string; dueDate: string }) => iou.dueDate >= iou.dateLent;
const dueAfterLentError = {
  error: "The due date can't be before the date you lent it",
  path: ["dueDate"],
};

// ---------- POST /api/ious ----------
export const iouInputSchema = z.object(iouFields).refine(dueAfterLent, dueAfterLentError);
export type IouInput = z.infer<typeof iouInputSchema>;

// The IOU form (adding and editing): the same rules, plus "12,50" with a comma
export const iouFormSchema = z
  .object({ ...iouFields, amount: formNumber(amountSchema) })
  .refine(dueAfterLent, { ...dueAfterLentError, ...onlyNeeds("dateLent", "dueDate") });

// ---------- PATCH /api/ious/[id] ----------
// Change any field, and/or mark it as paid ({ "settled": true }) or not paid.
// .partial() makes every field optional; .strict() rejects unknown fields.
export const iouPatchSchema = z
  .object(iouFields)
  .partial()
  .extend({ settled: z.boolean({ error: "settled must be true or false" }).optional() })
  .strict()
  .refine((patch) => Object.keys(patch).length > 0, { error: "Send at least one field to change" });

export type IouPatch = z.infer<typeof iouPatchSchema>;

// The date rule needs both dates, which might not both be in the patch,
// so the Route Handler checks it on the merged IOU.
export function breaksDateRule(iou: { dateLent: string; dueDate: string }) {
  return !dueAfterLent(iou);
}

// ---------- What the API sends back ----------
export type Iou = IouInput & {
  id: string;
  settled: boolean;
  settledAt: string | null; // the day it was marked as paid
};
