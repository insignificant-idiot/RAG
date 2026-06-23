import Card from "../ui/Card";
import cn from "../../utils/cn";

export default function StatCard({
  title,
  value,
  subtitle,
  variant = "default",
  className = "",
}) {
  const variants = {
    default: {
      border: "border-l-(--color-border)",
      dot: "border-(--color-border) bg-(--color-border)",
    },

    info: {
      border: "border-l-blue-600",
      dot: "border-blue-600 bg-blue-600",
    },

    success: {
      border: "border-l-emerald-600",
      dot: "border-emerald-600 bg-emerald-600",
    },

    warning: {
      border: "border-l-amber-600",
      dot: "border-amber-600 bg-amber-600",
    },

    danger: {
      border: "border-l-red-600",
      dot: "border-red-600 bg-red-600",
    },
  };

  const style = variants[variant] || variants.default;

  return (
    <Card
      className={cn(
        `
          relative
          overflow-hidden
          border-l-4
          p-6
          transition-all
          duration-200
        `,
        style.border,
        className,
      )}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <p
            className="
              font-mono
              text-xs
              uppercase
              tracking-[0.15em]
              text-foreground-muted
            "
          >
            {title}
          </p>

          <div
            className={cn(
              `
                h-2.5
                w-2.5
                shrink-0
                border
              `,
              style.dot,
            )}
          />
        </div>

        {/* Value */}
        <div>
          <p
            className="
              text-3xl
              font-bold
              leading-none
              tracking-tight
              sm:text-4xl
              lg:text-5xl
              text-(--color-foreground)
            "
          >
            {value ?? "-"}
          </p>
        </div>

        {/* Footer */}
        {subtitle && (
          <p
            className="
              text-sm
              leading-relaxed
              text-foreground-muted
            "
          >
            {subtitle}
          </p>
        )}
      </div>
    </Card>
  );
}
