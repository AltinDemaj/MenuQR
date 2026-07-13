"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice, cn } from "@/lib/utils";

type Category = { id: string; name: string };
type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  imagePath: string | null;
  available: boolean;
};

type CartLine = { id: string; name: string; price: number; quantity: number };

export function PosTerminal() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [tableLabel, setTableLabel] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [catRes, itemRes] = await Promise.all([
      fetch("/api/menu/categories"),
      fetch("/api/menu/items"),
    ]);
    const cats = await catRes.json();
    const menuItems = (await itemRes.json()).filter(
      (i: MenuItem) => i.available
    );
    setCategories(cats);
    setItems(menuItems);
    if (cats[0]) setActiveCategory(cats[0].id);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibleItems = useMemo(
    () => items.filter((i) => i.categoryId === activeCategory),
    [items, activeCategory]
  );

  const cartTotal = cart.reduce((s, l) => s + l.price * l.quantity, 0);
  const cartCount = cart.reduce((s, l) => s + l.quantity, 0);

  function addToCart(item: MenuItem) {
    setCart((prev) => {
      const existing = prev.find((l) => l.id === item.id);
      if (existing) {
        return prev.map((l) =>
          l.id === item.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        { id: item.id, name: item.name, price: item.price, quantity: 1 },
      ];
    });
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) =>
          l.id === id ? { ...l, quantity: l.quantity + delta } : l
        )
        .filter((l) => l.quantity > 0)
    );
  }

  async function checkout() {
    if (cart.length === 0) return;
    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tableLabel: tableLabel || undefined,
        items: cart.map((l) => ({
          menuItemId: l.id,
          name: l.name,
          price: l.price,
          quantity: l.quantity,
        })),
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      const data = await res.json();
      setLastOrder(formatPrice(data.total));
      setCart([]);
      setTableLabel("");
      setCartOpen(false);
      setTimeout(() => setLastOrder(null), 3000);
    }
  }

  if (loading) {
    return <p className="text-stone-500">Loading POS...</p>;
  }

  return (
    <div className="flex flex-col gap-4 md:min-h-[calc(100dvh-8rem)] md:flex-row">
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                activeCategory === cat.id
                  ? "bg-amber-600 text-white"
                  : "bg-white text-stone-600 ring-1 ring-stone-200"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-200 bg-white p-8 text-center text-stone-500">
            No items in this category. Add items in Menu first.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleItems.map((item) => (
              <button
                key={item.id}
                onClick={() => addToCart(item)}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition active:scale-[0.98]"
              >
                <div className="relative aspect-square w-full bg-stone-100">
                  {item.imagePath ? (
                    <Image
                      src={item.imagePath}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl font-bold text-amber-700/40">
                      {item.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-semibold text-stone-900">
                    {item.name}
                  </p>
                  <p className="mt-1 text-sm font-bold text-amber-700">
                    {formatPrice(item.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="hidden w-full max-w-sm flex-col rounded-2xl border border-stone-200 bg-white shadow-sm md:flex">
        <CartPanel
          cart={cart}
          cartTotal={cartTotal}
          tableLabel={tableLabel}
          setTableLabel={setTableLabel}
          updateQty={updateQty}
          checkout={checkout}
          submitting={submitting}
        />
      </div>

      {cartCount > 0 && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-20 left-4 right-4 z-30 flex items-center justify-between rounded-2xl bg-amber-600 px-5 py-4 text-white shadow-lg md:hidden"
        >
          <span className="flex items-center gap-2 font-medium">
            <ShoppingBag className="h-5 w-5" />
            {cartCount} items
          </span>
          <span className="font-bold">{formatPrice(cartTotal)}</span>
        </button>
      )}

      {lastOrder && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-green-600 px-5 py-2 text-sm font-medium text-white shadow-lg">
          Order complete · {lastOrder}
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden">
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-auto rounded-t-3xl bg-white p-4 safe-bottom">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">Current order</h3>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full p-2 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <CartPanel
              cart={cart}
              cartTotal={cartTotal}
              tableLabel={tableLabel}
              setTableLabel={setTableLabel}
              updateQty={updateQty}
              checkout={checkout}
              submitting={submitting}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function CartPanel({
  cart,
  cartTotal,
  tableLabel,
  setTableLabel,
  updateQty,
  checkout,
  submitting,
}: {
  cart: CartLine[];
  cartTotal: number;
  tableLabel: string;
  setTableLabel: (v: string) => void;
  updateQty: (id: string, delta: number) => void;
  checkout: () => void;
  submitting: boolean;
}) {
  return (
    <>
      <div className="border-b border-stone-100 p-4">
        <h3 className="font-bold text-stone-900">Order</h3>
        <Input
          className="mt-3"
          placeholder="Table / name (optional)"
          value={tableLabel}
          onChange={(e) => setTableLabel(e.target.value)}
        />
      </div>
      <div className="flex-1 space-y-2 overflow-auto p-4">
        {cart.length === 0 ? (
          <p className="text-center text-sm text-stone-400">Tap items to add</p>
        ) : (
          cart.map((line) => (
            <div
              key={line.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{line.name}</p>
                <p className="text-xs text-stone-500">
                  {formatPrice(line.price)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQty(line.id, -1)}
                  className="rounded-lg bg-white p-1.5 shadow-sm"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-sm font-bold">
                  {line.quantity}
                </span>
                <button
                  onClick={() => updateQty(line.id, 1)}
                  className="rounded-lg bg-white p-1.5 shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="border-t border-stone-100 p-4">
        <div className="mb-3 flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-amber-700">{formatPrice(cartTotal)}</span>
        </div>
        <Button
          className="w-full"
          disabled={cart.length === 0 || submitting}
          onClick={checkout}
        >
          {submitting ? "Processing..." : "Complete order"}
        </Button>
      </div>
    </>
  );
}
