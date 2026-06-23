import EmptyState from "./EmptyState";
import Spinner from "../ui/Spinner";

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = "No data found",
  emptyDescription = "There is nothing to display.",
  rowKey = "id",
  className = "",
}) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (!data?.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div
      className={`
        overflow-hidden
        border border-(--color-border)
        ${className}
      `}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-(--color-border) bg-(--color-surface)">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-left text-xs font-medium text-foreground-muted"
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((row) => (
              <tr
                key={row[rowKey]}
                className="border-b border-(--color-border) last:border-b-0"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-4 py-3 text-sm text-(--color-foreground)"
                  >
                    {column.render
                      ? column.render(row)
                      : (row[column.key] ?? "-")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
