"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { businessTypes } from "@/lib/validations";

const typeLabels: Record<(typeof businessTypes)[number], string> = {
  restaurant: "Restaurant",
  coffee_bar: "Coffee Bar",
  bar: "Bar",
  cafe: "Cafe",
  other: "Other",
};

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      businessType: form.get("businessType"),
    };

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Registration failed");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Business name
        </label>
        <Input name="name" required placeholder="e.g. Cafe Aurora" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Business type
        </label>
        <select
          name="businessType"
          required
          className="flex h-11 w-full rounded-xl border border-stone-200 bg-white px-4 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        >
          {businessTypes.map((type) => (
            <option key={type} value={type}>
              {typeLabels[type]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Email
        </label>
        <Input name="email" type="email" required placeholder="you@business.com" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Password
        </label>
        <Input name="password" type="password" required minLength={6} />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-amber-700 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
