// useMutation from TanStack Query (like M4) + router.refresh().
//
// In M4, after saving, invalidateQueries made TanStack Query fetch the
// accounts again in the browser. Here the pages are Server Components, so
// there's no cached list in the browser to update: router.refresh() asks the
// server for the current page again, and only the parts that changed update
// (the open dialog and what you typed stay as they are).
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { ApiError } from "./api";

export function useServerMutation<TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
  onSuccess?: (result: TResult, variables: TVariables) => void,
) {
  const router = useRouter();
  return useMutation<TResult, ApiError, TVariables>({
    mutationFn,
    onSuccess: (result, variables) => {
      router.refresh();
      onSuccess?.(result, variables);
    },
  });
}
