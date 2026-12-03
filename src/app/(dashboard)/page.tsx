import { Suspense } from "react";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { requirePageUser } from "@/lib/auth";
import { getDashboardStats } from "@/lib/crm-data";

async function DashboardContent() {
  await requirePageUser();
  const stats = await getDashboardStats();
  return <DashboardOverview stats={stats} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading dashboard metrics...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
