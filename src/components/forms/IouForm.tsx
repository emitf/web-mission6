"use client";
// Add or edit an IOU (from M4). 'use client': a form with state and events.
// Same Zod rules as the API: the amount is greater than 0, the date lent isn't
// in the future, and it can't be due before the day it was lent.
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { CURRENCY_INFO, DEFAULT_DUE_IN_DAYS, IOU_DIRECTION_LABELS } from "@/lib/constants";
import { addDays, today } from "@/lib/dates";
import { toCents } from "@/lib/money";
import { CURRENCIES, centsToInput } from "@/lib/schemas/common";
import { IOU_DIRECTIONS, iouFormSchema, type Iou } from "@/lib/schemas/iou";
import Button from "@/components/ui/Button";
import { apiRequest } from "./api";
import { applyServerErrors } from "./applyServerErrors";
import { ChoiceField, FormError, TextField, formActions, formClasses } from "./Field";
import { useServerMutation } from "./useServerMutation";

const DIRECTION_OPTIONS = IOU_DIRECTIONS.map((direction) => ({
  value: direction,
  label: IOU_DIRECTION_LABELS[direction],
}));
const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({
  value: currency,
  label: CURRENCY_INFO[currency].symbol,
  ariaLabel: CURRENCY_INFO[currency].label,
}));
const FIELDS = ["person", "direction", "amount", "currency", "dateLent", "dueDate", "note"];

type IouFormOutput = z.output<typeof iouFormSchema>;

// iou = undefined → a new IOU (POST); iou = {...} → edit it (PATCH)
export default function IouForm({ iou, onDone }: { iou?: Iou; onDone: (message?: string) => void }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.input<typeof iouFormSchema>, unknown, IouFormOutput>({
    resolver: zodResolver(iouFormSchema),
    defaultValues: iou
      ? { ...iou, amount: centsToInput(toCents(iou.amount)), note: iou.note ?? "" }
      : {
          direction: "owedToMe",
          person: "",
          amount: "",
          currency: "EUR",
          dateLent: today(),
          dueDate: addDays(today(), DEFAULT_DUE_IN_DAYS),
          note: "",
        },
  });

  const mutation = useServerMutation(
    (data: IouFormOutput) =>
      iou ? apiRequest<Iou>(`/api/ious/${iou.id}`, "PATCH", data) : apiRequest<Iou>("/api/ious", "POST", data),
    () => onDone(iou ? "IOU updated" : "IOU added"),
  );

  return (
    <form
      noValidate
      className={formClasses}
      onSubmit={handleSubmit((data) =>
        mutation.mutate(data, { onError: (error) => applyServerErrors(error, setError, FIELDS) }),
      )}
    >
      <ChoiceField
        id="iou-direction"
        legend="Who owes whom?"
        options={DIRECTION_OPTIONS}
        error={errors.direction}
        registration={register("direction")}
      />
      <TextField id="iou-person" label="Person" placeholder="e.g. Lucía" error={errors.person} {...register("person")} />
      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <TextField
          id="iou-amount"
          label="Amount"
          inputMode="decimal"
          placeholder="0,00"
          error={errors.amount}
          {...register("amount")}
        />
        <ChoiceField
          id="iou-currency"
          legend="Currency"
          options={CURRENCY_OPTIONS}
          error={errors.currency}
          registration={register("currency")}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="iou-date-lent" label="Date lent" type="date" max={today()} error={errors.dateLent} {...register("dateLent")} />
        <TextField id="iou-due-date" label="Due date" type="date" error={errors.dueDate} {...register("dueDate")} />
      </div>
      <TextField id="iou-note" label="What for?" optional placeholder="e.g. Concert ticket" error={errors.note} {...register("note")} />
      <FormError message={mutation.isError && !mutation.error.fields ? mutation.error.message : undefined} />
      <div className={formActions}>
        <Button type="submit" size="md" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : iou ? "Save changes" : "Add IOU"}
        </Button>
      </div>
    </form>
  );
}
