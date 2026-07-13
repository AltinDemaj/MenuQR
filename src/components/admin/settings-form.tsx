"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardTitle } from "@/components/ui/card";

export function SettingsForm({
  business,
}: {
  business: {
    id: string;
    name: string;
    logoPath: string | null;
    accentColor: string | null;
    businessType: string;
    slug: string;
  };
}) {
  const [name, setName] = useState(business.name);
  const [accentColor, setAccentColor] = useState(
    business.accentColor ?? "#d97706"
  );
  const [logoPath, setLogoPath] = useState(business.logoPath);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/business/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, accentColor }),
    });
    setSaving(false);
    setMessage(res.ok ? "Saved!" : "Failed to save");
  }

  async function uploadLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage("");
    const form = new FormData();
    form.append("logo", file);
    const res = await fetch("/api/business/logo", {
      method: "POST",
      body: form,
    });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      setLogoPath(data.logoPath);
      setMessage("Logo updated!");
    } else {
      setMessage(data.error ?? "Upload failed");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle className="mb-4">Business logo</CardTitle>
        <p className="mb-4 text-sm text-stone-500">
          Your logo appears on the public menu and in the center of your QR code.
        </p>
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl bg-stone-100 ring-1 ring-stone-200">
            {logoPath ? (
              <Image src={logoPath} alt="Logo" fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-stone-400">
                <Upload className="h-8 w-8" />
              </div>
            )}
          </div>
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={uploadLogo}
              disabled={uploading}
            />
            <span className="inline-flex h-11 items-center rounded-xl bg-stone-100 px-5 text-sm font-medium text-stone-900 hover:bg-stone-200">
              {uploading ? "Uploading..." : "Upload logo"}
            </span>
          </label>
        </div>
      </Card>

      <Card>
        <CardTitle className="mb-4">Branding</CardTitle>
        <form onSubmit={saveSettings} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              Business name
            </label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              Brand color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-11 w-14 cursor-pointer rounded-xl border border-stone-200"
              />
              <Input
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="flex-1"
              />
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Card>

      {message && (
        <p className="text-center text-sm font-medium text-amber-700">
          {message}
        </p>
      )}
    </div>
  );
}
