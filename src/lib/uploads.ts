import fs from "fs";
import path from "path";
import { uploadsDir } from "@/lib/db";

export function getBusinessUploadDir(businessId: string) {
  const dir = path.join(uploadsDir, businessId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export async function saveUploadedImage(
  businessId: string,
  file: File,
  filename: string
): Promise<string> {
  const dir = getBusinessUploadDir(businessId);
  const ext = path.extname(file.name) || ".jpg";
  const safeName = `${filename}${ext}`;
  const diskPath = path.join(dir, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(diskPath, buffer);
  return `/uploads/${businessId}/${safeName}`;
}

export function deleteUploadIfExists(publicPath: string | null | undefined) {
  if (!publicPath?.startsWith("/uploads/")) return;
  const diskPath = path.join(process.cwd(), "public", publicPath);
  if (fs.existsSync(diskPath)) {
    fs.unlinkSync(diskPath);
  }
}

export function getLogoDiskPath(publicPath: string | null | undefined): string | null {
  if (!publicPath?.startsWith("/uploads/")) return null;
  const diskPath = path.join(process.cwd(), "public", publicPath);
  return fs.existsSync(diskPath) ? diskPath : null;
}
