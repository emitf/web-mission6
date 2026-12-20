// Accessible form fields, so every form doesn't repeat the same markup (from M4).
// Each one does the four things from the accessibility slides:
// - a real <label htmlFor> joined to the input's id
// - aria-invalid when the field has an error
// - aria-describedby pointing to its hint and/or its error message
// - the error itself with role="alert" (in FieldError)
//
// Used with React Hook Form like a normal input:
//   <TextField id="account-name" label="Name" error={errors.name} {...register("name")} />
// register() gives name, onChange, onBlur and ref; in React 19 `ref` arrives as
// a normal prop, so we pass it on to the real <input>.
// Any React Hook Form error: all we read from it is the message
type RhfFieldError = { message?: string };

const inputClasses =
  "mt-1.5 w-full rounded-tile border border-ink-200 bg-white px-3.5 py-2.5 text-ink-950 placeholder:text-ink-400 focus:border-brand-600 focus:outline-2 focus:outline-brand-600/25 aria-invalid:border-loss-700 dark:border-ink-700 dark:bg-ink-950 dark:text-white dark:aria-invalid:border-loss-400";

// "account-name-hint account-name-error", or nothing if there's neither
function describedBy(id: string, hint?: string, error?: RhfFieldError) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function FieldError({ id, error }: { id: string; error?: { message?: string } }) {
  if (!error?.message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-loss-700 dark:text-loss-400">
      {error.message}
    </p>
  );
}

type TextFieldProps = React.ComponentProps<"input"> & {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: RhfFieldError;
};

export function TextField({ id, label, optional = false, hint, error, ...inputProps }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-ink-500 dark:text-ink-400"> (optional)</span>}
      </label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy(id, hint, error)}
        className={inputClasses}
        {...inputProps}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-500 dark:text-ink-400">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

// A group of radio buttons shown as pills. The <legend> is read once for the whole group.
// options: [{ value, label, ariaLabel? }] (ariaLabel when the label is just "€")
export function ChoiceField({
  id,
  legend,
  options,
  error,
  registration,
}: {
  id: string;
  legend: string;
  options: { value: string; label: string; ariaLabel?: string }[];
  error?: RhfFieldError;
  registration: React.ComponentProps<"input">;
}) {
  return (
    // aria-invalid goes on the group: radio buttons don't support it on their own
    <fieldset aria-describedby={error ? `${id}-error` : undefined} aria-invalid={error ? "true" : undefined}>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="cursor-pointer rounded-full border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-700 has-checked:border-brand-600 has-checked:bg-brand-600 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600 dark:border-ink-700 dark:text-ink-200"
          >
            <input
              type="radio"
              value={option.value}
              aria-label={option.ariaLabel}
              className="sr-only"
              {...registration}
            />
            <span aria-hidden={option.ariaLabel ? "true" : undefined}>{option.label}</span>
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} error={error} />
    </fieldset>
  );
}

// The message for errors that aren't about one field ("Can't reach the server")
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-tile bg-loss-50 px-4 py-3 text-sm font-medium text-loss-700 dark:bg-loss-400/15 dark:text-loss-100">
      {message}
    </p>
  );
}

export const formClasses = "space-y-5";
export const formActions = "flex flex-wrap items-center justify-end gap-3 pt-2";
