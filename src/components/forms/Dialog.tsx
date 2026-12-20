"use client";
// A panel that opens over the page, using the browser's own <dialog> (from M4):
// - showModal() keeps keyboard focus inside it and makes the page behind inert
// - Esc closes it (the browser fires "close", we tell the parent)
// The content is only rendered while it's open, so every time a form opens it
// starts fresh from its defaultValues.
// 'use client': it needs a ref and an effect to call showModal() on the DOM.
import { useEffect, useRef } from "react";
import Icon from "@/components/ui/Icon";
import { iconButton } from "@/components/ui/styles";

export default function Dialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Syncing React's `open` with the DOM dialog (this is DOM work, not fetching)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Start typing straight away: the field marked data-autofocus, or else the first one.
      // A number you came to change gets selected, ready to overwrite.
      const first =
        dialog.querySelector<HTMLInputElement>("[data-autofocus]") ??
        dialog.querySelector<HTMLInputElement>("input:not([type=hidden]):not([type=radio]), select, textarea");
      first?.focus();
      if (first?.hasAttribute("data-autofocus")) first.select?.();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="dialog-title"
      onClose={onClose}
      // m-auto: Tailwind removes the browser's centring margin, so it's added back
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100%-2rem))] rounded-card border border-ink-100 bg-white p-0 text-ink-950 shadow-lift backdrop:bg-ink-950/60 dark:border-ink-800 dark:bg-ink-900 dark:text-white"
    >
      {open && (
        <div className="p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="dialog-title" className="text-xl font-bold">
              {title}
            </h2>
            <button type="button" className={iconButton} aria-label="Close" onClick={onClose}>
              <Icon name="close" className="size-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
