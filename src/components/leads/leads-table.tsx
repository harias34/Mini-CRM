"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Search, Target, Trash2 } from "lucide-react";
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
import { LEAD_STATUSES } from "@/lib/validations";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { LeadStatus, LeadWithCustomer } from "@/types/crm";

interface LeadsTableProps {
  initialLeads: LeadWithCustomer[];
}

export function LeadsTable({ initialLeads }: LeadsTableProps) {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadWithCustomer[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [leadToDelete, setLeadToDelete] = useState<LeadWithCustomer | null>(
    null
  );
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

        const response = await fetch(`/api/leads?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Failed to load leads.");
        } else {
          setLeads(data.leads);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to filter leads right now.");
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

  async function handleStatusChange(leadId: string, newStatus: LeadStatus) {
    setUpdatingLeadId(leadId);
    setError(null);
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Failed to update lead status.");
        return;
      }
      setLeads((prev) =>
        prev.map((lead) => (lead.id === leadId ? data.lead : lead))
      );
      router.refresh();
    } catch {
      setError("Network error while updating lead status.");
    } finally {
      setUpdatingLeadId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!leadToDelete) return;
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/leads/${leadToDelete.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Failed to delete lead.");
        setIsDeleting(false);
        return;
      }

      setLeads((prev) => prev.filter((item) => item.id !== leadToDelete.id));
      setLeadToDelete(null);
      router.refresh();
    } catch {
      setError("Network error while deleting lead.");
    } finally {
      setIsDeleting(false);
    }
  }

  const totalFilteredValue = leads.reduce((sum, lead) => sum + lead.value, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
            Leads Pipeline
          </h2>
          <p className="text-sm text-neutral-500">
            Track opportunities across stages · Showing{" "}
            <span className="font-medium text-neutral-800">
              {leads.length}
            </span>{" "}
            leads worth{" "}
            <span className="font-medium text-neutral-800">
              {formatCurrency(totalFilteredValue)}
            </span>
          </p>
        </div>
        <Link href="/leads/new" className={cn(buttonVariants())}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Lead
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
              placeholder="Search by title, customer, company, or source..."
              className="pl-8"
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (value !== null) setStatusFilter(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Stages</SelectItem>
                {LEAD_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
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

      {/* Table */}
      <Card className="border-neutral-200 bg-white shadow-xs">
        <CardContent className="p-0">
          {isLoading && leads.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-neutral-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading leads...
            </div>
          ) : leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <Target className="h-8 w-8 text-neutral-300" />
              <p className="mt-2 text-sm font-medium text-neutral-800">
                No leads found
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Adjust your filters or add a new lead to your pipeline.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-neutral-50/70">
                    <TableHead>Lead Title</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden md:table-cell">Source</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium text-neutral-900">
                        {lead.title}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/customers/${lead.customer.id}`}
                          className="text-sm text-neutral-800 hover:underline"
                        >
                          {lead.customer.name}
                        </Link>
                        <p className="text-xs text-neutral-500">
                          {lead.customer.company}
                        </p>
                      </TableCell>
                      <TableCell className="hidden text-neutral-600 md:table-cell">
                        {lead.source}
                      </TableCell>
                      <TableCell className="font-medium text-neutral-900">
                        {formatCurrency(lead.value)}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={lead.status}
                          disabled={updatingLeadId === lead.id}
                          onValueChange={(value) => {
                            if (value !== null && value !== lead.status) {
                              handleStatusChange(lead.id, value as LeadStatus);
                            }
                          }}
                        >
                          <SelectTrigger size="sm" className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {LEAD_STATUSES.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="hidden text-xs text-neutral-500 lg:table-cell">
                        {formatDate(lead.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            href={`/leads/${lead.id}/edit`}
                            className={cn(
                              buttonVariants({
                                variant: "ghost",
                                size: "icon-sm",
                              })
                            )}
                            title="Edit lead"
                            aria-label={`Edit ${lead.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setLeadToDelete(lead)}
                            title="Delete lead"
                            aria-label={`Delete ${lead.title}`}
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
        open={Boolean(leadToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setLeadToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete lead?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-neutral-900">
                {leadToDelete?.title}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setLeadToDelete(null)}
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
              Delete Lead
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
