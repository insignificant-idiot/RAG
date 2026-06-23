export default function PageHeader({
  title,
  description,
  actions,
  className = "",
}) {
  return (
    <div
      className={`
        mb-8
        border-b
        border-(--color-border)
        pb-6

        flex
        flex-col
        gap-6

        lg:flex-row
        lg:items-end
        lg:justify-between

        ${className}
      `}
    >
      <div className="min-w-0">
        <h1
          className="
            font-bold
            tracking-tight

            text-3xl
            sm:text-4xl
            lg:text-5xl

            text-(--color-foreground)
          "
        >
          {title}
        </h1>

        {description && (
          <p
            className="
              mt-3
              max-w-3xl

              text-sm
              sm:text-base

              leading-relaxed
              text-foreground-muted
            "
          >
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div
          className="
            flex
            flex-wrap
            gap-2
            lg:justify-end
          "
        >
          {actions}
        </div>
      )}
    </div>
  );
}
