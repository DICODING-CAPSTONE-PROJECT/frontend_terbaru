export const KALEROSE_WHATSAPP_NUMBER = "6285174140768";

export interface DeliveryOrderOptions {
  productName?: string;
  priceLabel?: string;
  imageUrl?: string;
  isCustomOrder?: boolean;
  customSummary?: string;
  addons?: string[];
  estimatedTotal?: string;
  note?: string;
  greetingTo?: string;
  greetingFrom?: string;
}

export function resolveAbsoluteImageUrl(imageUrl?: string): string | undefined {
  const trimmed = imageUrl?.trim();
  if (!trimmed || trimmed.startsWith("data:")) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return encodeURI(trimmed);

  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://kalerose.vercel.app";

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return encodeURI(`${origin}${normalizedPath}`);
}

export function buildDeliveryOrderMessage(options: DeliveryOrderOptions = {}): string {
  const {
    productName,
    priceLabel,
    imageUrl,
    isCustomOrder = false,
    customSummary,
    addons = [],
    estimatedTotal,
    note,
    greetingTo,
    greetingFrom,
  } = options;

  const lines: string[] = ["Format Order Kalerose DELIVERY\u{1F339}"];

  if (productName) {
    lines.push(
      priceLabel
        ? `Produk: *${productName}* (${priceLabel})`
        : `Produk: *${productName}*`
    );
  } else if (isCustomOrder) {
    lines.push(
      customSummary?.trim()
        ? `Pesanan: Custom Order (${customSummary.trim()})`
        : "Pesanan: Custom Order"
    );
  }

  const resolvedImageUrl = resolveAbsoluteImageUrl(imageUrl);
  if (resolvedImageUrl) {
    lines.push(`Foto Produk: ${resolvedImageUrl}`);
  }

  if (addons.length > 0) {
    lines.push(`Add-on: ${addons.join(", ")}`);
  }

  if (estimatedTotal) {
    lines.push(`Estimasi Total: ${estimatedTotal}`);
  }

  lines.push(
    "",
    "Nama Pemesan: ",
    "No. HP: ",
    "",
    "Dikirim",
    "",
    "Tanggal/Jam: ",
    "Nama Penerima: ",
    "Alamat Penerima: ",
    "No.HP Penerima: ",
    "",
    "Isi kartu ucapan ditulis apa? ",
    `To: ${greetingTo?.trim() ?? ""}`,
    `Isi ucapan: ${note?.trim() ?? ""}`,
    "",
    `From: ${greetingFrom?.trim() ?? ""}`
  );

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${KALEROSE_WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`;
}

export function buildDeliveryOrderUrl(options: DeliveryOrderOptions = {}): string {
  return buildWhatsAppUrl(buildDeliveryOrderMessage(options));
}
