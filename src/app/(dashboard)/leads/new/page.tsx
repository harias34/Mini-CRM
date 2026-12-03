import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LeadForm } from "@/components/leads/lead-form";
import { requirePageUser } from "@/lib/auth";
import { listCustomers } from "@/lib/crm-data";

async function NewLeadContent({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  await requirePageUser();
  const [customers, query] = await Promise.all([
    listCustomers(),
    searchParams,
  ]);

  const customerOptions = customers.map((c) => ({
    id: c.id,
    name: c.name,
    company: c.company,
  }));

  return (
    <div className="space-y-4">
      <Link
        href="/leads"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Leads
      </Link>
      <LeadForm
        mode="create"
        customers={customerOptions}
        defaultCustomerId={query.customerId}
      />
    </div>
  );
}

export default function NewLeadPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading form...
        </div>
      }
    >
      <NewLeadContent searchParams={searchParams} />
    </Suspense>
  );
}
