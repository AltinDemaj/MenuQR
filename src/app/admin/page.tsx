import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getCurrentBusiness } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, menuItems, orders } from "@/lib/db/schema";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  QrCode,
  UtensilsCrossed,
  Monitor,
  ExternalLink,
  TrendingUp,
} from "lucide-react";
import { formatPrice, getBusinessMenuPath } from "@/lib/utils";

export default async function AdminDashboard() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.businessId, business.id));

  const items = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.businessId, business.id));

  const todayOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.businessId, business.id))
    .orderBy(desc(orders.createdAt))
    .limit(10);

  const todayTotal = todayOrders.reduce((s, o) => s + o.total, 0);
  const menuPath = getBusinessMenuPath(business);

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
      <p className="mt-1 text-stone-500">Welcome back, {business.name}</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-stone-500">Categories</p>
          <p className="mt-1 text-2xl font-bold">{cats.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Menu items</p>
          <p className="mt-1 text-2xl font-bold">{items.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Orders</p>
          <p className="mt-1 text-2xl font-bold">{todayOrders.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Revenue</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {formatPrice(todayTotal)}
          </p>
        </Card>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/pos">
          <Card className="flex items-center gap-4 p-4 transition hover:border-amber-200 hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Monitor className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">Open POS</CardTitle>
              <p className="text-sm text-stone-500">Take orders now</p>
            </div>
          </Card>
        </Link>
        <Link href="/admin/menu">
          <Card className="flex items-center gap-4 p-4 transition hover:border-amber-200 hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <UtensilsCrossed className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">Edit menu</CardTitle>
              <p className="text-sm text-stone-500">Add food & images</p>
            </div>
          </Card>
        </Link>
        <Link href="/admin/qr">
          <Card className="flex items-center gap-4 p-4 transition hover:border-amber-200 hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">QR code</CardTitle>
              <p className="text-sm text-stone-500">Print for tables</p>
            </div>
          </Card>
        </Link>
        <Link href={menuPath} target="_blank">
          <Card className="flex items-center gap-4 p-4 transition hover:border-amber-200 hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-stone-100 text-stone-600">
              <ExternalLink className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">Live menu</CardTitle>
              <p className="text-sm text-stone-500">{menuPath}</p>
            </div>
          </Card>
        </Link>
      </div>

      {todayOrders.length > 0 && (
        <Card className="mt-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-amber-600" />
            <CardTitle>Recent orders</CardTitle>
          </div>
          <div className="space-y-2">
            {todayOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-xl bg-stone-50 px-4 py-3 text-sm"
              >
                <span className="text-stone-600">
                  {order.tableLabel ?? "Walk-in"} ·{" "}
                  {new Date(order.createdAt).toLocaleTimeString()}
                </span>
                <span className="font-bold text-amber-700">
                  {formatPrice(order.total)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-6 sm:hidden">
        <Link href="/admin/pos">
          <Button className="h-12 w-full text-base">Open POS</Button>
        </Link>
      </div>
    </div>
  );
}
