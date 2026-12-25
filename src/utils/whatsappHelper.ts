export const KALEROSE_WHATSAPP_NUMBER = "6285174140768";

export interface DeliveryOrderOptions {
  productName?: string;
  priceLabel?: string;
  imageUrl?: string;
  isCustomOrder?: boolean;
  addons?: string[];
  estimatedTotal?: string;
  note?: string;
}

export function buildDeliveryOrderMessage(options: DeliveryOrderOptions = {}): string {
  const {
    productName,
    priceLabel,
    imageUrl,
    isCustomOrder = false,
    addons = [],
    estimatedTotal,
    note,
  } = options;

  const lines: string[] = ["Format Order Kalerose DELIVERY🌹"];

  if (productName) {
    lines.push(
      priceLabel
        ? `Produk: *${productName}* (${priceLabel})`
        : `Produk: *${productName}*`
    );
  } else if (isCustomOrder) {
    lines.push("Pesanan: Custom Order");
  }

  if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
    lines.push(`Foto Produk: ${imageUrl}`);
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
    "To: ",
    `Isi ucapan: ${note?.trim() ?? ""}`,
    "",
    "From: "
  );

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${KALEROSE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildDeliveryOrderUrl(options: DeliveryOrderOptions = {}): string {
  return buildWhatsAppUrl(buildDeliveryOrderMessage(options));
}
