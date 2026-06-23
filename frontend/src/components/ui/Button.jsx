export default function Button({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  fullWidth = false,
  className = "",
  onClick,
}) {
  const isDisabled = disabled || loading;

  const baseStyles = `
    inline-flex
    items-center
    justify-center
    gap-2
    px-4
    py-3
    text-xs
    font-mono
    uppercase
    tracking-wider
    border
    transition-all
    duration-150
    focus:outline-none
    active:translate-y-px
    disabled:opacity-40
    disabled:cursor-not-allowed
    select-none
  `;

  const variants = {
    primary: `
      bg-[var(--color-primary)]
      text-[var(--color-primary-foreground)]
      border-[var(--color-primary)]
      hover:opacity-90
    `,

    secondary: `
      bg-transparent
      text-[var(--color-foreground)]
      border-[var(--color-border)]
      hover:bg-[var(--color-surface-muted)]
    `,

    danger: `
      bg-red-700
      text-white
      border-red-700
      hover:bg-red-800
      hover:border-red-800
    `,

    success: `
      bg-emerald-700
      text-white
      border-emerald-700
      hover:bg-emerald-800
      hover:border-emerald-800
    `,

    warning: `
      bg-amber-600
      text-black
      border-amber-600
      hover:bg-amber-500
      hover:border-amber-500
    `,
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`
        ${baseStyles}
        ${variants[variant] || variants.primary}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {loading ? "Processing..." : children}
    </button>
  );
}
