import Card from "../ui/Card";

export default function EmptyState({
  title = "No data found",
  description = "There is currently nothing to display.",
  action = null,
  className = "",
}) {
  return (
    <Card
      className={`
        p-8 text-center
        ${className}
      `}
    >
      <div className="mx-auto max-w-md">
        <h3 className="text-lg font-semibold text-(--color-foreground)">
          {title}
        </h3>

        <p className="mt-2 text-sm text-foreground-muted">{description}</p>

        {action && <div className="mt-6">{action}</div>}
      </div>
    </Card>
  );
}
