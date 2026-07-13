"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

type Category = { id: string; name: string; sortOrder: number };
type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  imagePath: string | null;
  available: boolean;
};

export function MenuEditor() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    const [catRes, itemRes] = await Promise.all([
      fetch("/api/menu/categories"),
      fetch("/api/menu/items"),
    ]);
    setCategories(await catRes.json());
    setItems(await itemRes.json());
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    const res = await fetch("/api/menu/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategory.trim() }),
    });
    if (res.ok) {
      setNewCategory("");
      loadData();
    }
  }

  async function deleteCategory(id: string) {
    if (!confirm("Delete this category and all its items?")) return;
    await fetch(`/api/menu/categories/${id}`, { method: "DELETE" });
    loadData();
  }

  async function addItem(categoryId: string, form: HTMLFormElement) {
    const data = new FormData(form);
    const res = await fetch("/api/menu/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId,
        name: data.get("name"),
        description: data.get("description") || undefined,
        price: parseFloat(data.get("price") as string),
      }),
    });
    if (res.ok) {
      form.reset();
      loadData();
    }
  }

  async function uploadItemImage(itemId: string, file: File) {
    const form = new FormData();
    form.append("image", file);
    await fetch(`/api/menu/items/${itemId}/image`, {
      method: "POST",
      body: form,
    });
    loadData();
  }

  async function deleteItem(id: string) {
    if (!confirm("Delete this menu item?")) return;
    await fetch(`/api/menu/items/${id}`, { method: "DELETE" });
    loadData();
  }

  async function toggleAvailable(item: MenuItem) {
    await fetch(`/api/menu/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });
    loadData();
  }

  if (loading) {
    return <p className="text-stone-500">Loading menu...</p>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle className="mb-4">Add category</CardTitle>
        <form onSubmit={addCategory} className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="e.g. Coffee, Burgers, Desserts"
          />
          <Button type="submit" className="shrink-0">
            <Plus className="mr-1 h-4 w-4" />
            Add
          </Button>
        </form>
      </Card>

      {categories.length === 0 ? (
        <Card>
          <p className="text-stone-500">
            No categories yet. Add your first category — items will appear in
            POS automatically.
          </p>
        </Card>
      ) : (
        categories.map((category) => {
          const categoryItems = items.filter(
            (item) => item.categoryId === category.id
          );

          return (
            <Card key={category.id}>
              <div className="mb-4 flex items-center justify-between">
                <CardTitle>{category.name}</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteCategory(category.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>

              <div className="mb-4 space-y-3">
                {categoryItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-xl border border-stone-100 bg-stone-50 p-3"
                  >
                    <label className="relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-stone-200">
                      {item.imagePath ? (
                        <Image
                          src={item.imagePath}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-stone-400">
                          <Camera className="h-5 w-5" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadItemImage(item.id, file);
                        }}
                      />
                    </label>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-medium ${!item.available ? "text-stone-400 line-through" : "text-stone-900"}`}
                      >
                        {item.name}
                      </p>
                      {item.description && (
                        <p className="text-sm text-stone-500">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-1 text-sm font-semibold text-amber-700">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleAvailable(item)}
                      >
                        {item.available ? "Hide" : "Show"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addItem(category.id, e.currentTarget);
                }}
                className="grid gap-3 border-t border-stone-100 pt-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <Input name="name" required placeholder="Item name" />
                <Input name="description" placeholder="Description" />
                <Input
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="Price"
                />
                <Button type="submit">
                  <Plus className="mr-1 h-4 w-4" />
                  Add item
                </Button>
              </form>
            </Card>
          );
        })
      )}
    </div>
  );
}
