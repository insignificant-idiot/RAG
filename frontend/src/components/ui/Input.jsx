export default function Input({
  label,
  error,
  className = "",
  id,
  type = "text",
  ...props
}) {
  const inputId =
    id ||
    `input-${label
      ?.toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")}`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={inputId}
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

      <input
        id={inputId}
        type={type}
        className={`
          w-full
          border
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
          focus:ring-0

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
