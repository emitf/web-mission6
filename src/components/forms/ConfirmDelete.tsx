"use client";
// A delete button that asks first, inside the page (from M4):
//   [Delete]  →  "Delete this?  [Cancel] [Yes, delete]"
// (The browser's own window.confirm() popup can be blocked, and then nothing
// happens at all, so the question is part of the app instead.)
// - Focus moves to "Cancel": pressing Enter by accident never deletes anything.
// - Esc or Cancel goes back to the button, with the focus on it again.
// 'use client': it keeps "am I asking?" in useState and moves the focus.
import { useEffect, useRef, useState } from "react";

const small =
  "rounded-full px-3.5 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-60";

export default function ConfirmDelete({
  question,
  onConfirm,
  isPending,
  label,
  children,
}: {
  question: string;
  onConfirm: () => void;
  isPending: boolean;
  label?: string; // for screen readers, when the button only shows an icon
  children: React.ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);

  // Moving the keyboard focus is DOM work, so it happens after rendering
  useEffect(() => {
    if (asking) cancelRef.current?.focus();
    else if (wasAsking.current) triggerRef.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  if (!asking) {
    return (
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        onClick={() => setAsking(true)}
        className={`${small} text-loss-700 hover:bg-loss-50 dark:text-loss-400 dark:hover:bg-loss-400/15`}
      >
        {children}
      </button>
    );
  }

  return (
    <span
      role="group"
      aria-label={question}
      className="inline-flex flex-wrap items-center gap-2"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          // Close only this question, not the dialog it may be inside
          event.preventDefault();
          event.stopPropagation();
          setAsking(false);
        }
      }}
    >
      <span className="text-sm font-medium">{question}</span>
      <button
        ref={cancelRef}
        type="button"
        onClick={() => setAsking(false)}
        disabled={isPending}
        className={`${small} border border-ink-200 dark:border-ink-700`}
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={isPending}
        className={`${small} bg-loss-700 text-white hover:bg-loss-700/90 dark:bg-loss-400 dark:text-ink-950`}
      >
        {isPending ? "Deleting…" : "Yes, delete"}
      </button>
    </span>
  );
}
