import { redirect } from "next/navigation";
import { getCurrentBusiness } from "@/lib/auth";
import { QrDisplay } from "@/components/qr/qr-display";

export default async function AdminQrPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-900">QR Code</h1>
      <p className="mt-1 text-stone-500">
        Print this on tables — customers scan to see your menu.
      </p>
      <div className="mt-6">
        <QrDisplay
          slug={business.slug}
          businessType={business.businessType}
          logoPath={business.logoPath}
        />
      </div>
    </div>
  );
}
