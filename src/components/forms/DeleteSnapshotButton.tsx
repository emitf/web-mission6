"use client";
// Delete one day from the history (like M4). 'use client': it sends a
// DELETE to my API when clicked, then refreshes the page.
import Icon from "@/components/ui/Icon";
import { apiRequest } from "./api";
import ConfirmDelete from "./ConfirmDelete";
import { useServerMutation } from "./useServerMutation";

export default function DeleteSnapshotButton({ id, dateText }: { id: string; dateText: string }) {
  const mutation = useServerMutation(() => apiRequest(`/api/snapshots/${id}`, "DELETE"));
  return (
    <>
      {mutation.isError && (
        <span role="alert" className="text-sm font-medium text-loss-700 dark:text-loss-400">
          {mutation.error.message}
        </span>
      )}
      <ConfirmDelete
        question={`Delete the record of ${dateText}?`}
        label={`Delete the record of ${dateText}`}
        onConfirm={() => mutation.mutate(undefined)}
        isPending={mutation.isPending}
      >
        <Icon name="close" className="size-4" />
      </ConfirmDelete>
    </>
  );
}
