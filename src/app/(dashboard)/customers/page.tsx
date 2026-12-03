import { Suspense } from "react";
import { CustomersTable } from "@/components/customers/customers-table";
import { requirePageUser } from "@/lib/auth";
import { listCustomers } from "@/lib/crm-data";

async function CustomersContent() {
  await requirePageUser();
  const customers = await listCustomers();
  return <CustomersTable initialCustomers={customers} />;
}

export default function CustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading customers...
        </div>
      }
    >
      <CustomersContent />
    </Suspense>
  );
}
