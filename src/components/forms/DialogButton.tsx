"use client";
// A button that opens a form in a Dialog, and shows a short confirmation
// ("Account added") once the form says it's done.
// 'use client': it keeps whether the dialog is open in useState.
//
// The form is passed as a function, form(done), so the form can close the
// dialog itself. (That's why the buttons that use this are client components
// too: a Server Component can't pass a function to a client one.)
import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Dialog from "./Dialog";

// How long the "Account added" message stays on screen (from M4)
const NOTICE_DURATION_MS = 4000;

export default function DialogButton({
  label,
  title,
  variant = "primary",
  size = "md",
  className,
  form,
}: {
  label: React.ReactNode;
  title: string;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  className?: string;
  form: (done: (message?: string) => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  // Hide the message after a few seconds (a timer is a side effect)
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), NOTICE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  function done(message?: string) {
    setOpen(false);
    if (message) setNotice(message);
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog open={open} title={title} onClose={() => setOpen(false)}>
        {form(done)}
      </Dialog>
      {/* role="status": screen readers say it without moving the focus.
          bottom-24 on mobile so it sits above the tab bar. */}
      <p
        role="status"
        className={`fixed right-5 bottom-24 z-50 rounded-full bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lift transition-opacity lg:bottom-6 dark:bg-white dark:text-ink-950 ${notice ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        {notice}
      </p>
    </>
  );
}
