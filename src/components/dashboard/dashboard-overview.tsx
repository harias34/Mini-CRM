import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  Target,
  Users,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/types/crm";

interface DashboardOverviewProps {
  stats: DashboardStats;
}

const BAR_COLOR_MAP: Record<string, string> = {
  New: "bg-slate-500",
  Contacted: "bg-sky-500",
  Interested: "bg-amber-500",
  Converted: "bg-emerald-600",
  Lost: "bg-red-500",
};

export function DashboardOverview({ stats }: DashboardOverviewProps) {
  const conversionRate =
    stats.totalLeads > 0
      ? Math.round((stats.convertedLeads / stats.totalLeads) * 100)
      : 0;

  const statCards = [
    {
      label: "Total Customers",
      value: stats.totalCustomers.toString(),
      subtext: `${stats.activeCustomers} active accounts`,
      icon: Users,
    },
    {
      label: "Total Leads",
      value: stats.totalLeads.toString(),
      subtext: `${stats.activeLeads} currently active`,
      icon: Target,
    },
    {
      label: "Active Pipeline",
      value: formatCurrency(stats.pipelineValue),
      subtext: `${stats.activeLeads} open opportunities`,
      icon: DollarSign,
    },
    {
      label: "Converted Leads",
      value: stats.convertedLeads.toString(),
      subtext: `${formatCurrency(stats.convertedValue)} closed (${conversionRate}% rate)`,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
            Business Overview
          </h2>
          <p className="text-sm text-neutral-500">
            Track your customers, sales pipeline, and recent team interactions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/customers/new"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Add Customer
          </Link>
          <Link
            href="/leads/new"
            className={cn(buttonVariants({ size: "sm" }))}
          >
            Add Lead
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className="border-neutral-200 bg-white shadow-xs"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                  {card.label}
                </CardTitle>
                <Icon className="h-4 w-4 text-neutral-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-neutral-900">
                  {card.value}
                </div>
                <p className="mt-1 text-xs text-neutral-500">{card.subtext}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Lead Pipeline & Quick Summary */}
      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="border-neutral-200 bg-white shadow-xs lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-neutral-900">
                Lead Pipeline Breakdown
              </CardTitle>
              <CardDescription className="text-neutral-500">
                Distribution of leads across each stage
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-neutral-500">
              <XCircle className="h-3.5 w-3.5 text-red-500" />
              <span>{stats.lostLeads} lost</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.leadStatusBreakdown.map((item) => {
              const percentage =
                stats.totalLeads > 0
                  ? Math.round((item.count / stats.totalLeads) * 100)
                  : 0;
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <StatusBadge value={item.status} />
                      <span className="text-xs text-neutral-500">
                        {item.count} {item.count === 1 ? "lead" : "leads"}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-neutral-700">
                      {formatCurrency(item.value)} ({percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        BAR_COLOR_MAP[item.status] ?? "bg-neutral-700"
                      )}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Recent Leads */}
        <Card className="border-neutral-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-neutral-900">
                Recent Leads
              </CardTitle>
              <CardDescription className="text-neutral-500">
                Latest opportunities added
              </CardDescription>
            </div>
            <Link
              href="/leads"
              className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats.recentLeads.length === 0 ? (
              <p className="py-6 text-center text-sm text-neutral-500">
                No leads recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {stats.recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/leads/${lead.id}/edit`}
                        className="block truncate text-sm font-medium text-neutral-900 hover:underline"
                      >
                        {lead.title}
                      </Link>
                      <p className="truncate text-xs text-neutral-500">
                        {lead.customer.company} · {formatCurrency(lead.value)}
                      </p>
                    </div>
                    <StatusBadge value={lead.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card className="border-neutral-200 bg-white shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base text-neutral-900">
              Recent Customer Activities
            </CardTitle>
            <CardDescription className="text-neutral-500">
              Latest calls, meetings, emails, and follow-up notes
            </CardDescription>
          </div>
          <Link
            href="/activities"
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900"
          >
            All activities
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {stats.recentActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="h-8 w-8 text-neutral-300" />
              <p className="mt-2 text-sm text-neutral-500">
                No customer interactions logged yet.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {stats.recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge value={activity.type} />
                      <Link
                        href={`/customers/${activity.customer.id}`}
                        className="text-sm font-medium text-neutral-900 hover:underline"
                      >
                        {activity.customer.name}
                      </Link>
                      <span className="text-xs text-neutral-400">
                        ({activity.customer.company})
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      {activity.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-neutral-500">
                    {formatDateTime(activity.activityDate)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
