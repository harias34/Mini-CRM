import { Suspense } from "react";
import { ActivitiesManager } from "@/components/activities/activities-manager";
import { requirePageUser } from "@/lib/auth";
import { listActivities, listCustomers } from "@/lib/crm-data";

async function ActivitiesContent() {
  await requirePageUser();
  const [activities, customers] = await Promise.all([
    listActivities(),
    listCustomers(),
  ]);

  const customerOptions = customers.map((c) => ({
    id: c.id,
    name: c.name,
    company: c.company,
  }));

  return (
    <ActivitiesManager
      initialActivities={activities}
      customers={customerOptions}
    />
  );
}

export default function ActivitiesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading activities...
        </div>
      }
    >
      <ActivitiesContent />
    </Suspense>
  );
}
