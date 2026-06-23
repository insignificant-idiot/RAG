import Card from "../ui/Card";
import Button from "../ui/Button";

export default function ErrorState({
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this content.",
  retryText = "Try Again",
  onRetry,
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

        {onRetry && (
          <div className="mt-6">
            <Button onClick={onRetry}>{retryText}</Button>
          </div>
        )}
      </div>
    </Card>
  );
}
