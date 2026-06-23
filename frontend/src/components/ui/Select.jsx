export default function Select({
  label,
  error,
  id,
  options = [],
  placeholder = "Select an option",
  className = "",
  ...props
}) {
  const selectId =
    id ||
    `select-${label
      ?.toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")}`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={selectId}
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

      <select
        id={selectId}
        className={`
          monolith-select
          w-full

          border
          border-(--color-border)

          bg-(--color-surface)
          px-4
          py-3

          text-sm
          text-(--color-foreground)

          outline-none
          transition-all
          duration-150

          focus:bg-surface-muted

          ${error ? "border-red-600" : "border-(--color-border)"}

          ${className}
        `}
        {...props}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => {
          const value = typeof option === "string" ? option : option.value;

          const optionLabel =
            typeof option === "string" ? option : option.label;

          return (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          );
        })}
      </select>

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
