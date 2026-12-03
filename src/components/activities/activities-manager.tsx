"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity as ActivityIcon, Loader2, Search, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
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
import { formatDateTime } from "@/lib/format";
import type { ActivityType, ActivityWithCustomer } from "@/types/crm";

interface CustomerOption {
  id: string;
  name: string;
  company: string;
}

interface ActivitiesManagerProps {
  initialActivities: ActivityWithCustomer[];
  customers: CustomerOption[];
}

export function ActivitiesManager({
  initialActivities,
  customers,
}: ActivitiesManagerProps) {
  const router = useRouter();
  const [activities, setActivities] =
    useState<ActivityWithCustomer[]>(initialActivities);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [customerFilter, setCustomerFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New activity form state
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [type, setType] = useState<ActivityType>("Call");
  const [activityDate, setActivityDate] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (typeFilter !== "All") params.set("type", typeFilter);
        if (customerFilter !== "All") params.set("customerId", customerFilter);

        const response = await fetch(`/api/activities?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Failed to load activities.");
        } else {
          setActivities(data.activities);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to filter activities right now.");
        }
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, typeFilter, customerFilter]);

  async function handleCreateActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          type,
          description,
          activityDate: activityDate
            ? new Date(activityDate).toISOString()
            : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || "Failed to log activity.");
        setIsSaving(false);
        return;
      }

      setActivities((prev) => [data.activity, ...prev]);
      setDescription("");
      setActivityDate("");
      router.refresh();
    } catch {
      setFormError("Network error while logging activity.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);
    try {
      const response = await fetch(`/api/activities/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Failed to delete activity.");
        return;
      }
      setActivities((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    } catch {
      setError("Network error while deleting activity.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
          Activities & Interaction History
        </h2>
        <p className="text-sm text-neutral-500">
          Log calls, meetings, follow-ups, and review customer interaction notes.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Log New Activity Card */}
        <Card className="h-fit border-neutral-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base text-neutral-900">
              Record Interaction
            </CardTitle>
            <CardDescription className="text-neutral-500">
              Add a call, meeting, or follow-up note for any customer.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {customers.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Add a customer first before recording activities.
              </p>
            ) : (
              <form onSubmit={handleCreateActivity} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="act-customer">Customer</Label>
                  <Select
                    value={customerId}
                    onValueChange={(value) => {
                      if (value !== null) setCustomerId(value);
                    }}
                    disabled={isSaving}
                  >
                    <SelectTrigger id="act-customer" className="w-full">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name} ({c.company})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="act-type">Type</Label>
                  <Select
                    value={type}
                    onValueChange={(value) => {
                      if (value !== null) setType(value as ActivityType);
                    }}
                    disabled={isSaving}
                  >
                    <SelectTrigger id="act-type" className="w-full">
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
                  <Label htmlFor="act-date">
                    Date & Time{" "}
                    <span className="font-normal text-neutral-400">
                      (optional, defaults to now)
                    </span>
                  </Label>
                  <Input
                    id="act-date"
                    type="datetime-local"
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="act-description">Interaction Notes</Label>
                  <Textarea
                    id="act-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What was discussed and what are the next steps?"
                    rows={3}
                    required
                    disabled={isSaving}
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                  >
                    {formError}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isSaving}>
                  {isSaving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Activity
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Activity Feed & Filters */}
        <div className="space-y-4 lg:col-span-2">
          <Card className="border-neutral-200 bg-white shadow-xs">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notes or customer..."
                  className="pl-8"
                />
              </div>

              <div className="w-full sm:w-36">
                <Select
                  value={typeFilter}
                  onValueChange={(value) => {
                    if (value !== null) setTypeFilter(value);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Types</SelectItem>
                    {ACTIVITY_TYPES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-44">
                <Select
                  value={customerFilter}
                  onValueChange={(value) => {
                    if (value !== null) setCustomerFilter(value);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="All Customers" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Customers</SelectItem>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <Card className="border-neutral-200 bg-white shadow-xs">
            <CardContent className="p-4">
              {isLoading && activities.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-sm text-neutral-500">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading activities...
                </div>
              ) : activities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <ActivityIcon className="h-8 w-8 text-neutral-300" />
                  <p className="mt-2 text-sm font-medium text-neutral-800">
                    No matching activities
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Log a new interaction or adjust your filters.
                  </p>
                </div>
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
                          <Link
                            href={`/customers/${activity.customer.id}`}
                            className="text-sm font-medium text-neutral-900 hover:underline"
                          >
                            {activity.customer.name}
                          </Link>
                          <span className="text-xs text-neutral-400">
                            ({activity.customer.company})
                          </span>
                          <span className="text-xs text-neutral-500">
                            · {formatDateTime(activity.activityDate)}
                          </span>
                        </div>
                        <p className="text-sm text-neutral-700">
                          {activity.description}
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleDelete(activity.id)}
                        disabled={deletingId === activity.id}
                        aria-label="Delete activity"
                        className="text-neutral-400 hover:text-red-600"
                      >
                        {deletingId === activity.id ? (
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
    </div>
  );
}
