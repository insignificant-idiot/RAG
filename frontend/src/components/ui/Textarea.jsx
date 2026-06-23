export default function Textarea({
  label,
  error,
  id,
  rows = 5,
  className = "",
  ...props
}) {
  const textareaId =
    id ||
    `textarea-${label
      ?.toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")}`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={textareaId}
          className="
            block
            font-mono
            text-xs
            uppercase
            tracking-wider
            text-(--color-foreground)
          "
        >
          {label}
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        className={`
          w-full
          min-h-30
          resize-y

          border
          border-(--color-border)

          bg-(--color-surface)
          px-4
          py-3

          text-sm
          text-(--color-foreground)

          placeholder:text-foreground-muted

          outline-none
          transition-all
          duration-150

          focus:bg-surface-muted

          ${error ? "border-red-600" : "border-(--color-border)"}

          ${className}
        `}
        {...props}
      />

      {error && (
        <p
          role="alert"
          className="
            font-mono
            text-xs
            uppercase
            tracking-wide
            text-red-600
          "
        >
          {error}
        </p>
      )}
    </div>
  );
}
