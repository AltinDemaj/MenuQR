import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db, eq } from "@/lib/db";
import { menuItems } from "@/lib/db/schema";
import { getCurrentBusiness } from "@/lib/auth";
import { menuItemSchema } from "@/lib/validations";

export async function GET() {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.businessId, business.id))
    .orderBy(menuItems.sortOrder);

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = menuItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const existing = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.categoryId, parsed.data.categoryId));

  const id = nanoid();
  const [created] = await db
    .insert(menuItems)
    .values({
      id,
      businessId: business.id,
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      price: parsed.data.price,
      available: parsed.data.available ?? true,
      sortOrder: existing.length,
    })
    .returning();

  return NextResponse.json(created);
}
