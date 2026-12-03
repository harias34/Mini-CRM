import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ActivityType, CustomerStatus, LeadStatus } from "@/types/crm";

const STATUS_STYLE_MAP: Record<string, string> = {
  // Customer statuses
  Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Inactive: "border-neutral-200 bg-neutral-100 text-neutral-600",

  // Lead statuses
  New: "border-slate-200 bg-slate-100 text-slate-700",
  Contacted: "border-sky-200 bg-sky-50 text-sky-700",
  Interested: "border-amber-200 bg-amber-50 text-amber-800",
  Converted: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Lost: "border-red-200 bg-red-50 text-red-700",

  // Activity types
  Call: "border-sky-200 bg-sky-50 text-sky-700",
  Meeting: "border-indigo-200 bg-indigo-50 text-indigo-700",
  "Follow-up": "border-amber-200 bg-amber-50 text-amber-800",
  Email: "border-neutral-200 bg-neutral-100 text-neutral-700",
  Note: "border-stone-200 bg-stone-100 text-stone-700",
};

interface StatusBadgeProps {
  value: CustomerStatus | LeadStatus | ActivityType | string;
  className?: string;
}

export function StatusBadge({ value, className }: StatusBadgeProps) {
  const style =
    STATUS_STYLE_MAP[value] ??
    "border-neutral-200 bg-neutral-100 text-neutral-700";

  return (
    <Badge
      variant="outline"
      className={cn("font-medium", style, className)}
    >
      {value}
    </Badge>
  );
}
