import QRCode from "qrcode";

const QR_DARK = "#242923"; // Deep obsidian-olive matching stationery ink
const QR_LIGHT = "#F8F4EC"; // Warm ivory card background

export interface QrGenerateOptions {
  margin?: number;
  width?: number;
}

/**
 * Generates a print-sharp branded SVG QR code with High error correction (H = 30%),
 * suitable for stationery keepsakes and WhatsApp cards.
 */
export async function generateQrSvg(
  targetUrl: string,
  options: QrGenerateOptions = {},
): Promise<string> {
  return QRCode.toString(targetUrl, {
    type: "svg",
    errorCorrectionLevel: "H",
    margin: options.margin ?? 2,
    width: options.width ?? 320,
    color: {
      dark: QR_DARK,
      light: QR_LIGHT,
    },
  });
}

/**
 * Generates a PNG data URL QR code for direct mobile downloads and previews.
 */
export async function generateQrDataUrl(
  targetUrl: string,
  options: QrGenerateOptions = {},
): Promise<string> {
  return QRCode.toDataURL(targetUrl, {
    type: "image/png",
    errorCorrectionLevel: "H",
    margin: options.margin ?? 2,
    width: options.width ?? 512,
    color: {
      dark: QR_DARK,
      light: QR_LIGHT,
    },
  });
}

/**
 * Generates a raw PNG Buffer QR code for HTTP downloads (`image/png`).
 */
export async function generateQrPngBuffer(
  targetUrl: string,
  options: QrGenerateOptions = {},
): Promise<Buffer> {
  return QRCode.toBuffer(targetUrl, {
    type: "png",
    errorCorrectionLevel: "H",
    margin: options.margin ?? 2,
    width: options.width ?? 512,
    color: {
      dark: QR_DARK,
      light: QR_LIGHT,
    },
  });
}
