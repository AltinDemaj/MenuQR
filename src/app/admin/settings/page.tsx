import { redirect } from "next/navigation";
import { getCurrentBusiness } from "@/lib/auth";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-900">Settings</h1>
      <p className="mt-1 text-stone-500">
        Logo, branding, and business profile.
      </p>
      <div className="mt-6">
        <SettingsForm business={business} />
      </div>
    </div>
  );
}
