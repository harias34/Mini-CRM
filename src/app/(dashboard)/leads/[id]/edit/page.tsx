import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LeadForm } from "@/components/leads/lead-form";
import { requirePageUser } from "@/lib/auth";
import { listCustomers } from "@/lib/crm-data";
import { prisma } from "@/lib/prisma";
import type { LeadStatus } from "@/types/crm";

async function EditLeadContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePageUser();
  const { id } = await params;

  const [lead, customers] = await Promise.all([
    prisma.lead.findUnique({ where: { id } }),
    listCustomers(),
  ]);

  if (!lead) {
    notFound();
  }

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
        mode="edit"
        customers={customerOptions}
        initialData={{
          id: lead.id,
          title: lead.title,
          customerId: lead.customerId,
          source: lead.source,
          status: lead.status as LeadStatus,
          value: lead.value,
          createdAt: lead.createdAt.toISOString(),
        }}
      />
    </div>
  );
}

export default function EditLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading lead...
        </div>
      }
    >
      <EditLeadContent params={params} />
    </Suspense>
  );
}
