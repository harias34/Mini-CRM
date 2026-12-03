import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CustomerForm } from "@/components/customers/customer-form";
import { requirePageUser } from "@/lib/auth";

async function NewCustomerContent() {
  await requirePageUser();
  return (
    <div className="space-y-4">
      <Link
        href="/customers"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Customers
      </Link>
      <CustomerForm mode="create" />
    </div>
  );
}

export default function NewCustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading form...
        </div>
      }
    >
      <NewCustomerContent />
    </Suspense>
  );
}
