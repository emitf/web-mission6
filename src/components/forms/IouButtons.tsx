"use client";
// The IOU actions: add one, and on each row Edit, Paid / Not paid, Delete.
// 'use client': they open dialogs and send requests when clicked.
import { formatMoney, toCents } from "@/lib/money";
import type { Iou } from "@/lib/schemas/iou";
import Icon from "@/components/ui/Icon";
import { apiRequest } from "./api";
import ConfirmDelete from "./ConfirmDelete";
import DialogButton from "./DialogButton";
import IouForm from "./IouForm";
import { useServerMutation } from "./useServerMutation";

export function AddIouButton() {
  return (
    <DialogButton
      title="New IOU"
      variant="secondary"
      label={
        <>
          <Icon name="plus" className="size-4" />
          Add IOU
        </>
      }
      form={(done) => <IouForm onDone={done} />}
    />
  );
}

const small =
  "rounded-full border border-ink-200 px-3.5 py-1.5 text-sm font-semibold hover:border-brand-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-60 dark:border-ink-700";

export function IouActions({ iou }: { iou: Iou }) {
  const url = `/api/ious/${iou.id}`;
  // "Lucía, 25,00 €": so each button says which IOU it's for (screen readers)
  const who = `${iou.person}, ${formatMoney(toCents(iou.amount), iou.currency)}`;

  // Paid = { settled: true }. "Not paid" puts it back (if you clicked by mistake).
  const settleMutation = useServerMutation((settled: boolean) => apiRequest(url, "PATCH", { settled }));
  const deleteMutation = useServerMutation(() => apiRequest(url, "DELETE"));
  const failed = settleMutation.error ?? deleteMutation.error;

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {failed && (
        <p role="alert" className="w-full text-right text-sm font-medium text-loss-700 dark:text-loss-400">
          {failed.message}
        </p>
      )}
      {/* Only open IOUs can be edited, like M4 */}
      {!iou.settled && (
        <DialogButton
          title="Edit IOU"
          variant="secondary"
          size="md"
          className="!px-3.5 !py-1.5"
          label={<span aria-label={`Edit: ${who}`}>Edit</span>}
          form={(done) => <IouForm iou={iou} onDone={done} />}
        />
      )}
      <button
        type="button"
        className={small}
        disabled={settleMutation.isPending}
        aria-label={iou.settled ? `Mark as not paid: ${who}` : `Mark as paid: ${who}`}
        onClick={() => settleMutation.mutate(!iou.settled)}
      >
        {settleMutation.isPending ? "Saving…" : iou.settled ? "Not paid" : "Paid"}
      </button>
      <ConfirmDelete
        question={`Delete the IOU with ${iou.person}?`}
        label={`Delete the IOU with ${who}`}
        onConfirm={() => deleteMutation.mutate(undefined)}
        isPending={deleteMutation.isPending}
      >
        <Icon name="close" className="size-4" />
      </ConfirmDelete>
    </div>
  );
}
