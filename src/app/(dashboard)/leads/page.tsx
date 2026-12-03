import { Suspense } from "react";
import { LeadsTable } from "@/components/leads/leads-table";
import { requirePageUser } from "@/lib/auth";
import { listLeads } from "@/lib/crm-data";

async function LeadsContent() {
  await requirePageUser();
  const leads = await listLeads();
  return <LeadsTable initialLeads={leads} />;
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading leads...
        </div>
      }
    >
      <LeadsContent />
    </Suspense>
  );
}
