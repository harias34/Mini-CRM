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
import { Textarea } from "@/components/ui/textarea";
import { CUSTOMER_STATUSES } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { Customer, CustomerStatus } from "@/types/crm";

interface CustomerFormProps {
  mode: "create" | "edit";
  initialData?: Customer;
}

export function CustomerForm({ mode, initialData }: CustomerFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialData);

  const [name, setName] = useState(initialData?.name ?? "");
  const [email, setEmail] = useState(initialData?.email ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [company, setCompany] = useState(initialData?.company ?? "");
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [status, setStatus] = useState<CustomerStatus>(
    initialData?.status ?? "Active"
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const endpoint = isEdit
        ? `/api/customers/${initialData!.id}`
        : "/api/customers";
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, company, address, status }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to save customer.");
        setIsSubmitting(false);
        return;
      }

      const targetId = isEdit ? initialData!.id : data.customer.id;
      router.push(`/customers/${targetId}`);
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
          {isEdit ? "Edit Customer" : "Add New Customer"}
        </CardTitle>
        <CardDescription className="text-neutral-500">
          {isEdit
            ? "Update contact information and account status."
            : "Create a new customer profile in your CRM."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="customer-name">Full Name</Label>
              <Input
                id="customer-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Nair"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customer-company">Company</Label>
              <Input
                id="customer-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Brightleaf Retail"
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="customer-email">Email Address</Label>
              <Input
                id="customer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@brightleaf.co"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customer-phone">Phone Number</Label>
              <Input
                id="customer-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-8810"
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="customer-status">Status</Label>
              <Select
                value={status}
                onValueChange={(value) => {
                  if (value !== null) setStatus(value as CustomerStatus);
                }}
                disabled={isSubmitting}
              >
                <SelectTrigger id="customer-status" className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {CUSTOMER_STATUSES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="customer-address">Business Address</Label>
            <Textarea
              id="customer-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="420 Market St, San Francisco, CA"
              rows={3}
              disabled={isSubmitting}
            />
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
              href={isEdit ? `/customers/${initialData!.id}` : "/customers"}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Cancel
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEdit ? "Save Changes" : "Create Customer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
