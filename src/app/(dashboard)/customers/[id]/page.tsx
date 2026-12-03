import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import { requirePageUser } from "@/lib/auth";
import { getCustomerById } from "@/lib/crm-data";

async function CustomerDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePageUser();
  const { id } = await params;
  const customer = await getCustomerById(id);

  if (!customer) {
    notFound();
  }

  return <CustomerDetailView customer={customer} />;
}

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading customer details...
        </div>
      }
    >
      <CustomerDetailContent params={params} />
    </Suspense>
  );
}
