import { Suspense } from "react";
import { SettingsForms } from "@/components/settings/settings-forms";
import { requirePageUser } from "@/lib/auth";

async function SettingsContent() {
  const user = await requirePageUser();
  return <SettingsForms user={user} />;
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading settings...
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
