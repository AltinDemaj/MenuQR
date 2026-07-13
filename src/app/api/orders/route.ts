import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import { getCurrentBusiness } from "@/lib/auth";
import { orderSchema } from "@/lib/validations";

export async function GET() {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await db
    .select()
    .from(orders)
    .where(eq(orders.businessId, business.id))
    .orderBy(desc(orders.createdAt))
    .limit(50);

  const withItems = await Promise.all(
    result.map(async (order) => {
      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));
      return { ...order, items };
    })
  );

  return NextResponse.json(withItems);
}

export async function POST(request: Request) {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = orderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const total = parsed.data.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const orderId = nanoid();

  await db.insert(orders).values({
    id: orderId,
    businessId: business.id,
    total,
    status: "completed",
    tableLabel: parsed.data.tableLabel ?? null,
    createdAt: new Date(),
  });

  for (const item of parsed.data.items) {
    await db.insert(orderItems).values({
      id: nanoid(),
      orderId,
      menuItemId: item.menuItemId ?? null,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    });
  }

  return NextResponse.json({ id: orderId, total });
}
