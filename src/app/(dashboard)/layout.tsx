import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requirePageUser } from "@/lib/auth";

function ShellFallback() {
  return (
    <div className="flex min-h-screen bg-neutral-50">
      <div className="hidden w-60 border-r border-neutral-200 bg-white lg:block" />
      <div className="flex flex-1 flex-col">
        <div className="h-14 border-b border-neutral-200 bg-white" />
        <div className="p-6 text-sm text-neutral-500">Loading workspace...</div>
      </div>
    </div>
  );
}

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageUser();
  return <AppShell user={user}>{children}</AppShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
