import { NextResponse } from "next/server";
import { generateQrDataUrl, generateQrPng } from "@/lib/qr";
import { getCurrentBusiness } from "@/lib/auth";
import { getBusinessMenuUrl } from "@/lib/utils";

export async function GET(request: Request) {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";

  const origin =
    process.env.NEXT_PUBLIC_APP_URL ??
    request.headers.get("origin") ??
    "http://localhost:3000";

  const menuUrl = getBusinessMenuUrl(business, origin);

  if (format === "png") {
    const png = await generateQrPng(menuUrl, business.logoPath);

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${business.slug}-menu-qr.png"`,
      },
    });
  }

  const qrDataUrl = await generateQrDataUrl(menuUrl, business.logoPath);

  return NextResponse.json({ menuUrl, qrDataUrl });
}
