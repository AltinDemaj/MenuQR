import { redirect } from "next/navigation";
import { getBusinessBySlug } from "@/lib/business";
import { getBusinessMenuPath } from "@/lib/utils";

export default async function LegacyMenuRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) redirect("/");
  redirect(getBusinessMenuPath(business));
}
