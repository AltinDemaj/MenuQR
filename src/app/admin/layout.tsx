import { redirect } from "next/navigation";
import { getCurrentBusiness } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const business = await getCurrentBusiness();
  if (!business) {
    redirect("/login");
  }

  return (
    <AdminShell businessName={business.name} logoPath={business.logoPath}>
      {children}
    </AdminShell>
  );
}
