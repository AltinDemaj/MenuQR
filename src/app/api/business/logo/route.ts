import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { getCurrentBusiness } from "@/lib/auth";
import { deleteUploadIfExists, saveUploadedImage } from "@/lib/uploads";

export async function POST(request: Request) {
  const business = await getCurrentBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("logo");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 });
  }

  deleteUploadIfExists(business.logoPath);
  const logoPath = await saveUploadedImage(business.id, file, "logo");

  const [updated] = await db
    .update(businesses)
    .set({ logoPath })
    .where(eq(businesses.id, business.id))
    .returning();

  return NextResponse.json(updated);
}
