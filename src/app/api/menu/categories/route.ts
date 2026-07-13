import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db, eq } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { getCurrentBusiness } from "@/lib/auth";
import { categorySchema } from "@/lib/validations";

export async function GET() {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.businessId, business.id))
    .orderBy(categories.sortOrder);

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const existing = await db
    .select()
    .from(categories)
    .where(eq(categories.businessId, business.id));

  const id = nanoid();
  const [created] = await db
    .insert(categories)
    .values({
      id,
      businessId: business.id,
      name: parsed.data.name,
      sortOrder: existing.length,
    })
    .returning();

  return NextResponse.json(created);
}
