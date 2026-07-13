import { notFound, redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, menuItems } from "@/lib/db/schema";
import { getBusinessByPath, getBusinessBySlug } from "@/lib/business";
import { PublicMenu } from "@/components/menu/public-menu";
import { getBusinessMenuPath, RESERVED_SLUGS } from "@/lib/utils";

export default async function PublicMenuCatchAllPage({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;

  if (segments.length === 0 || RESERVED_SLUGS.has(segments[0].toLowerCase())) {
    notFound();
  }

  let business = null;

  if (segments.length === 1) {
    business = await getBusinessBySlug(segments[0]);
  } else if (segments.length === 2) {
    business = await getBusinessByPath(segments[0], segments[1]);
    if (!business) {
      business = await getBusinessBySlug(segments[1]);
      if (business && getBusinessMenuPath(business) !== `/${segments[0]}/${segments[1]}`) {
        redirect(getBusinessMenuPath(business));
      }
    }
  } else {
    notFound();
  }

  if (!business) notFound();

  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.businessId, business.id))
    .orderBy(categories.sortOrder);

  const items = await db
    .select()
    .from(menuItems)
    .where(
      and(
        eq(menuItems.businessId, business.id),
        eq(menuItems.available, true)
      )
    )
    .orderBy(menuItems.sortOrder);

  return <PublicMenu business={business} categories={cats} items={items} />;
}
