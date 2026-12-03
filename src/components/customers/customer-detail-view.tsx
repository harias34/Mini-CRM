"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVITY_TYPES } from "@/lib/validations";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Activity, ActivityType, CustomerDetail } from "@/types/crm";

interface CustomerDetailViewProps {
  customer: CustomerDetail;
}

export function CustomerDetailView({ customer }: CustomerDetailViewProps) {
  const router = useRouter();
  const [activities, setActivities] = useState<Activity[]>(customer.activities);
  const [type, setType] = useState<ActivityType>("Call");
  const [description, setDescription] = useState("");
  const [activityDate, setActivityDate] = useState("");
  const [isSavingActivity, setIsSavingActivity] = useState(false);
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(
    null
  );
  const [activityError, setActivityError] = useState<string | null>(null);

  async function handleAddActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActivityError(null);
    setIsSavingActivity(true);

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customer.id,
          type,
          description,
          activityDate: activityDate
            ? new Date(activityDate).toISOString()
            : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setActivityError(data.error || "Unable to save interaction.");
        setIsSavingActivity(false);
        return;
      }

      setActivities((prev) => [data.activity, ...prev]);
      setDescription("");
      setActivityDate("");
      router.refresh();
    } catch {
      setActivityError("Network error while logging activity.");
    } finally {
      setIsSavingActivity(false);
    }
  }

  async function handleDeleteActivity(id: string) {
    setDeletingActivityId(id);
    setActivityError(null);
    try {
      const response = await fetch(`/api/activities/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json();
        setActivityError(data.error || "Unable to delete activity.");
        return;
      }
      setActivities((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    } catch {
      setActivityError("Network error while deleting activity.");
    } finally {
      setDeletingActivityId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customers
          </Link>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
              {customer.name}
            </h2>
            <StatusBadge value={customer.status} />
          </div>
          <p className="text-sm text-neutral-500">{customer.company}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/leads/new?customerId=${customer.id}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add Lead
          </Link>
          <Link
            href={`/customers/${customer.id}/edit`}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            <Pencil className="mr-1.5 h-4 w-4" />
            Edit Customer
          </Link>
        </div>
      </div>

      {/* Customer Info & Leads Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-neutral-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base text-neutral-900">
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5 text-neutral-700">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
              <span>{customer.company}</span>
            </div>
            <div className="flex items-start gap-2.5 text-neutral-700">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
              <span className="break-all">{customer.email}</span>
            </div>
            <div className="flex items-start gap-2.5 text-neutral-700">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
              <span>{customer.phone}</span>
            </div>
            <div className="flex items-start gap-2.5 text-neutral-700">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
              <span>{customer.address || "No address on file"}</span>
            </div>
            <p className="border-t border-neutral-100 pt-3 text-xs text-neutral-500">
              Customer since {formatDate(customer.createdAt)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-neutral-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-neutral-900">
                Associated Leads ({customer.leads.length})
              </CardTitle>
              <CardDescription className="text-neutral-500">
                Sales opportunities linked to this customer
              </CardDescription>
            </div>
            <Link
              href={`/leads/new?customerId=${customer.id}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              New Lead
            </Link>
          </CardHeader>
          <CardContent>
            {customer.leads.length === 0 ? (
              <p className="py-6 text-center text-sm text-neutral-500">
                No leads linked to this customer yet.
              </p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {customer.leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <Link
                        href={`/leads/${lead.id}/edit`}
                        className="text-sm font-medium text-neutral-900 hover:underline"
                      >
                        {lead.title}
                      </Link>
                      <p className="text-xs text-neutral-500">
                        Source: {lead.source} · {formatCurrency(lead.value)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge value={lead.status} />
                      <Link
                        href={`/leads/${lead.id}/edit`}
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "xs" })
                        )}
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Management Section */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-neutral-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base text-neutral-900">
              Log Interaction
            </CardTitle>
            <CardDescription className="text-neutral-500">
              Record a call, meeting, email, or follow-up note.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddActivity} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="activity-type">Interaction Type</Label>
                <Select
                  value={type}
                  onValueChange={(value) => {
                    if (value !== null) setType(value as ActivityType);
                  }}
                  disabled={isSavingActivity}
                >
                  <SelectTrigger id="activity-type" className="w-full">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_TYPES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="activity-date">
                  Date & Time{" "}
                  <span className="font-normal text-neutral-400">
                    (optional, defaults to now)
                  </span>
                </Label>
                <Input
                  id="activity-date"
                  type="datetime-local"
                  value={activityDate}
                  onChange={(e) => setActivityDate(e.target.value)}
                  disabled={isSavingActivity}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="activity-notes">Notes</Label>
                <Textarea
                  id="activity-notes"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary of call, next steps, or meeting outcome..."
                  rows={3}
                  required
                  disabled={isSavingActivity}
                />
              </div>

              {activityError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  {activityError}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isSavingActivity}
              >
                {isSavingActivity && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Add Activity
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-neutral-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base text-neutral-900">
              Activity History ({activities.length})
            </CardTitle>
            <CardDescription className="text-neutral-500">
              Chronological log of interactions with {customer.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="py-8 text-center text-sm text-neutral-500">
                No interactions recorded for this customer yet.
              </p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={activity.type} />
                        <span className="text-xs text-neutral-500">
                          {formatDateTime(activity.activityDate)}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-700">
                        {activity.description}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDeleteActivity(activity.id)}
                      disabled={deletingActivityId === activity.id}
                      aria-label="Delete activity"
                      className="text-neutral-400 hover:text-red-600"
                    >
                      {deletingActivityId === activity.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
