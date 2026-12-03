"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CustomerSummary } from "@/types/crm";

interface CustomersTableProps {
  initialCustomers: CustomerSummary[];
}

export function CustomersTable({ initialCustomers }: CustomersTableProps) {
  const router = useRouter();
  const [customers, setCustomers] =
    useState<CustomerSummary[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customerToDelete, setCustomerToDelete] =
    useState<CustomerSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (statusFilter !== "All") params.set("status", statusFilter);

        const response = await fetch(`/api/customers?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Failed to load customers.");
        } else {
          setCustomers(data.customers);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to filter customers right now.");
        }
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, statusFilter]);

  async function handleConfirmDelete() {
    if (!customerToDelete) return;
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/customers/${customerToDelete.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Failed to delete customer.");
        setIsDeleting(false);
        return;
      }

      setCustomers((prev) =>
        prev.filter((item) => item.id !== customerToDelete.id)
      );
      setCustomerToDelete(null);
      router.refresh();
    } catch {
      setError("Network error while deleting customer.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
            Customers
          </h2>
          <p className="text-sm text-neutral-500">
            Manage your business contacts, companies, and account statuses.
          </p>
        </div>
        <Link href="/customers/new" className={cn(buttonVariants())}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Customer
        </Link>
      </div>

      {/* Filters */}
      <Card className="border-neutral-200 bg-white shadow-xs">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or company..."
              className="pl-8"
            />
          </div>
          <div className="w-full sm:w-44">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (value !== null) setStatusFilter(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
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

      {/* Table */}
      <Card className="border-neutral-200 bg-white shadow-xs">
        <CardContent className="p-0">
          {isLoading && customers.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-neutral-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading customers...
            </div>
          ) : customers.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <Users className="h-8 w-8 text-neutral-300" />
              <p className="mt-2 text-sm font-medium text-neutral-800">
                No customers found
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Try adjusting your search or add your first customer.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-neutral-50/70">
                    <TableHead>Customer</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead className="hidden md:table-cell">Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Leads / Notes
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">Added</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <Link
                          href={`/customers/${customer.id}`}
                          className="font-medium text-neutral-900 hover:underline"
                        >
                          {customer.name}
                        </Link>
                        <p className="text-xs text-neutral-500">
                          {customer.email}
                        </p>
                      </TableCell>
                      <TableCell className="text-neutral-700">
                        {customer.company}
                      </TableCell>
                      <TableCell className="hidden text-neutral-600 md:table-cell">
                        {customer.phone}
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={customer.status} />
                      </TableCell>
                      <TableCell className="hidden text-xs text-neutral-600 sm:table-cell">
                        {customer._count?.leads ?? 0} leads ·{" "}
                        {customer._count?.activities ?? 0} activities
                      </TableCell>
                      <TableCell className="hidden text-xs text-neutral-500 lg:table-cell">
                        {formatDate(customer.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            href={`/customers/${customer.id}`}
                            className={cn(
                              buttonVariants({
                                variant: "ghost",
                                size: "icon-sm",
                              })
                            )}
                            title="View details"
                            aria-label={`View ${customer.name}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/customers/${customer.id}/edit`}
                            className={cn(
                              buttonVariants({
                                variant: "ghost",
                                size: "icon-sm",
                              })
                            )}
                            title="Edit customer"
                            aria-label={`Edit ${customer.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setCustomerToDelete(customer)}
                            title="Delete customer"
                            aria-label={`Delete ${customer.name}`}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(customerToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setCustomerToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete customer?</DialogTitle>
            <DialogDescription>
              This will permanently remove{" "}
              <span className="font-medium text-neutral-900">
                {customerToDelete?.name}
              </span>{" "}
              ({customerToDelete?.company}) along with all associated leads and
              activity records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCustomerToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
