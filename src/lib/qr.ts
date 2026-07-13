import QRCode from "qrcode";
import sharp from "sharp";
import { getLogoDiskPath } from "@/lib/uploads";

export async function generateQrPng(menuUrl: string, logoPath?: string | null) {
  const qrBuffer = await QRCode.toBuffer(menuUrl, {
    width: 1024,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#1c1917", light: "#ffffff" },
  });

  const diskLogo = getLogoDiskPath(logoPath);
  if (!diskLogo) {
    return qrBuffer;
  }

  const logoSize = Math.floor(1024 * 0.22);
  const logo = await sharp(diskLogo)
    .resize(logoSize, logoSize, { fit: "cover" })
    .png()
    .toBuffer();

  const whitePad = Math.floor(logoSize * 1.15);
  const paddedLogo = await sharp({
    create: {
      width: whitePad,
      height: whitePad,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();

  const left = Math.floor((1024 - whitePad) / 2);
  const top = Math.floor((1024 - whitePad) / 2);

  return sharp(qrBuffer)
    .composite([{ input: paddedLogo, left, top }])
    .png()
    .toBuffer();
}

export async function generateQrDataUrl(menuUrl: string, logoPath?: string | null) {
  const png = await generateQrPng(menuUrl, logoPath);
  return `data:image/png;base64,${png.toString("base64")}`;
}
