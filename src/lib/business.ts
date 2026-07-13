import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { getBusinessTypePath, RESERVED_SLUGS } from "@/lib/utils";

export async function getBusinessBySlug(slug: string) {
  if (RESERVED_SLUGS.has(slug.toLowerCase())) return null;

  const [business] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.slug, slug.toLowerCase()))
    .limit(1);

  return business ?? null;
}

export async function getBusinessByPath(typePath: string, slug: string) {
  const [business] = await db
    .select()
    .from(businesses)
    .where(
      and(
        eq(businesses.slug, slug.toLowerCase()),
        eq(businesses.businessType, resolveTypeFromPath(typePath))
      )
    )
    .limit(1);

  return business ?? null;
}

function resolveTypeFromPath(typePath: string): string {
  const map: Record<string, string> = {
    "coffee-bars": "coffee_bar",
    restaurants: "restaurant",
    bars: "bar",
    cafes: "cafe",
    places: "other",
  };
  return map[typePath.toLowerCase()] ?? "";
}

export function isValidTypePath(typePath: string): boolean {
  return [
    "coffee-bars",
    "restaurants",
    "bars",
    "cafes",
    "places",
  ].includes(typePath.toLowerCase());
}

export function businessMatchesPath(
  business: { businessType: string; slug: string },
  typePath: string,
  slug: string
) {
  return (
    business.slug === slug.toLowerCase() &&
    getBusinessTypePath(business.businessType) === typePath.toLowerCase()
  );
}
