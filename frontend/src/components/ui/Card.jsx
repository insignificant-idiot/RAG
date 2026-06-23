export default function Card({
  children,
  className = "",
  hover = false,
  onClick,
}) {
  const Component = onClick ? "button" : "div";

  return (
    <Component
      onClick={onClick}
      className={`
        w-full
        border
        border-(--color-border)
        bg-(--color-surface)
        p-4
        text-left
        transition-all
        duration-150

        ${
          hover || onClick
            ? "cursor-pointer hover:bg-surface-muted"
            : ""
        }

        ${className}
      `}
    >
      {children}
    </Component>
  );
}
