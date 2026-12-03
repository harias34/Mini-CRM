import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CustomerForm } from "@/components/customers/customer-form";
import { requirePageUser } from "@/lib/auth";
import { getCustomerById } from "@/lib/crm-data";

async function EditCustomerContent({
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

  return (
    <div className="space-y-4">
      <Link
        href={`/customers/${customer.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Customer Details
      </Link>
      <CustomerForm mode="edit" initialData={customer} />
    </div>
  );
}

export default function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading customer...
        </div>
      }
    >
      <EditCustomerContent params={params} />
    </Suspense>
  );
}
