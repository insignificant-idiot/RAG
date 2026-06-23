import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { getAgentDashboard } from "../../api/tickets.api";

import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";

function DataTable({ title, rows, labelKey, valueKey = "count" }) {
  const getBarColor = (label) => {
    const value = String(label).toLowerCase();
    if (value.includes("high")) return "bg-red-500";
    if (value.includes("medium")) return "bg-amber-500";
    if (value.includes("low")) return "bg-emerald-500";
    if (value.includes("closed")) return "bg-emerald-500";
    if (value.includes("progress")) return "bg-blue-500";
    if (value.includes("open")) return "bg-amber-500";
    return "bg-primary";
  };

  return (
    <Card className="h-full p-0">
      {/* Header */}
      <div className="border-b border-(--color-border) px-5 py-4">
        <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-(--color-foreground)">
          {title}
        </h2>
      </div>
      {/* Content */}
      <div className="space-y-4 p-5">
        {!rows?.length ? (
          <p className="text-sm text-foreground-muted">No data available.</p>
        ) : (
          rows.map((row, index) => (
            <div key={`${row[labelKey]}-${index}`} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm text-(--color-foreground)">
                  {row[labelKey]}
                </span>
                <span className="font-mono text-sm font-semibold text-(--color-foreground)">
                  {row[valueKey]}
                </span>
              </div>
              <div className="h-2 border border-(--color-border) bg-(--color-surface-muted)">
                <div
                  className={`h-full ${getBarColor(row[labelKey])}`}
                  style={{ width: `${Math.min(row[valueKey] * 10, 100)}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

export default function AgentDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const data = await getAgentDashboard();
        setDashboard(data);
      } catch (error) {
        toast.error(error?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Spinner label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-350 px-4 py-6 md:px-6 md:py-8">
        <PageHeader
          title="Agent Dashboard"
          description="Overview of support operations and ticket activity."
        />

        {/* KPI */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <StatCard
            title="OPEN TICKETS"
            value={dashboard?.total_open ?? 0}
            subtitle="Awaiting resolution"
            variant="warning"
          />
          <StatCard
            title="CLOSED TODAY"
            value={dashboard?.closed_today ?? 0}
            subtitle="Resolved in last 24h"
            variant="success"
          />
        </div>

        {/* Analytics */}
        <div className="grid gap-6 lg:grid-cols-3">
          <DataTable
            title="Request Types"
            rows={dashboard?.charts?.by_type || []}
            labelKey="request_type"
          />
          <DataTable
            title="Priority Distribution"
            rows={dashboard?.charts?.by_priority || []}
            labelKey="priority"
          />
          <DataTable
            title="Status Distribution"
            rows={dashboard?.charts?.by_status || []}
            labelKey="status"
          />
        </div>
      </div>
    </div>
  );
}
