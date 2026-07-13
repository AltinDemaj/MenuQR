"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, ExternalLink, Upload } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { getBusinessMenuPath } from "@/lib/utils";

export function QrDisplay({
  slug,
  businessType,
  logoPath,
}: {
  slug: string;
  businessType: string;
  logoPath?: string | null;
}) {
  const [menuUrl, setMenuUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [loading, setLoading] = useState(true);

  const menuPath = getBusinessMenuPath({ businessType, slug });

  useEffect(() => {
    fetch("/api/qr")
      .then((res) => res.json())
      .then((data) => {
        setMenuUrl(data.menuUrl);
        setQrDataUrl(data.qrDataUrl);
        setLoading(false);
      });
  }, [logoPath]);

  if (loading) {
    return <p className="text-stone-500">Generating QR code...</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="flex flex-col items-center text-center">
        <CardTitle className="mb-2">Your menu QR code</CardTitle>
        <p className="mb-6 max-w-sm text-sm text-stone-500">
          Print this QR and place it on tables. Customers scan to see your live
          menu — logo included in the center.
        </p>

        {qrDataUrl && (
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <Image
              src={qrDataUrl}
              alt="Menu QR code"
              width={280}
              height={280}
              unoptimized
              className="mx-auto"
            />
          </div>
        )}

        <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href="/api/qr?format=png"
            download
            className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-600 px-5 text-sm font-medium text-white hover:bg-amber-700"
          >
            <Download className="mr-2 h-4 w-4" />
            Download PNG
          </a>
          <a
            href={menuPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-stone-100 px-5 text-sm font-medium text-stone-900 hover:bg-stone-200"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Preview menu
          </a>
        </div>
      </Card>

      <Card>
        <CardTitle className="mb-2">Menu link</CardTitle>
        <p className="mb-2 text-sm text-stone-500">Your public menu URL:</p>
        <div className="rounded-xl bg-stone-50 p-4">
          <code className="break-all text-sm font-medium text-stone-800">
            {menuPath}
          </code>
        </div>
        <p className="mt-3 break-all text-xs text-stone-400">{menuUrl}</p>
        <p className="mt-4 text-sm text-stone-500">
          Short link also works: <strong>/{slug}</strong>
        </p>
        {!logoPath && (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            <Upload className="mt-0.5 h-4 w-4 shrink-0" />
            Upload your logo in Settings to show it in the QR code center.
          </p>
        )}
      </Card>
    </div>
  );
}
