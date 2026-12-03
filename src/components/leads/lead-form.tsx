"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
import { LEAD_STATUSES } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { Lead, LeadStatus } from "@/types/crm";

interface CustomerOption {
  id: string;
  name: string;
  company: string;
}

interface LeadFormProps {
  mode: "create" | "edit";
  customers: CustomerOption[];
  initialData?: Lead;
  defaultCustomerId?: string;
}

const COMMON_SOURCES = [
  "Website",
  "Referral",
  "LinkedIn",
  "Inbound Email",
  "Trade Show",
  "Existing Client",
  "Cold Outreach",
];

export function LeadForm({
  mode,
  customers,
  initialData,
  defaultCustomerId,
}: LeadFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [customerId, setCustomerId] = useState(
    initialData?.customerId ?? defaultCustomerId ?? customers[0]?.id ?? ""
  );
  const [source, setSource] = useState(initialData?.source ?? "Website");
  const [status, setStatus] = useState<LeadStatus>(
    initialData?.status ?? "New"
  );
  const [value, setValue] = useState(
    initialData ? String(initialData.value) : "0"
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const endpoint = isEdit ? `/api/leads/${initialData!.id}` : "/api/leads";
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          customerId,
          source,
          status,
          value: Number(value),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to save lead.");
        setIsSubmitting(false);
        return;
      }

      router.push("/leads");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="max-w-2xl border-neutral-200 bg-white shadow-xs">
      <CardHeader>
        <CardTitle className="text-lg text-neutral-900">
          {isEdit ? "Edit Lead" : "Create New Lead"}
        </CardTitle>
        <CardDescription className="text-neutral-500">
          {isEdit
            ? "Update lead stage, source, or estimated deal value."
            : "Track a new sales opportunity linked to a customer."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {customers.length === 0 ? (
          <div className="space-y-3 rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
            <p>
              You need at least one customer before creating a lead.
            </p>
            <Link href="/customers/new" className={cn(buttonVariants({ size: "sm" }))}>
              Create Customer First
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="lead-title">Lead Title</Label>
              <Input
                id="lead-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Annual Support Contract"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="lead-customer">Customer</Label>
                <Select
                  value={customerId}
                  onValueChange={(val) => {
                    if (val !== null) setCustomerId(val);
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="lead-customer" className="w-full">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.company})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lead-source">Lead Source</Label>
                <Select
                  value={source}
                  onValueChange={(val) => {
                    if (val !== null) setSource(val);
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="lead-source" className="w-full">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMON_SOURCES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="lead-status">Status</Label>
                <Select
                  value={status}
                  onValueChange={(val) => {
                    if (val !== null) setStatus(val as LeadStatus);
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="lead-status" className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_STATUSES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lead-value">Potential Value (USD)</Label>
                <Input
                  id="lead-value"
                  type="number"
                  min={0}
                  step="1"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Link
                href="/leads"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Cancel
              </Link>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isEdit ? "Save Changes" : "Create Lead"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
