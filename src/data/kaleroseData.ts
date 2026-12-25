export type PriceType = "fixed" | "adjustable" | "by_request";

export type Product = {
  id?: string;
  name: string;
  priceType: PriceType;
  price: number | null;
  occasion: string;
  image: string;
  alt: string;
  isAvailable?: boolean;
};

export type Recipient = "Perempuan" | "Laki-laki";
export type RecommendationOccasion =
  | "Birthday"
  | "Romance"
  | "Celebration"
  | "Just Because";
export type ChatRecipient = "Laki-laki" | "Perempuan" | "Keluarga" | "Sahabat";
export type ChatOccasion =
  | "Graduation"
  | "Birthday"
  | "Anniversary"
  | "Romantic Gesture"
  | "Condolence";
export type ChatColor =
  | "Bold & Romantic Maroon"
  | "Soft Pastel / Nude"
  | "Fresh Green & White"
  | "Pilihan Florist";
export type ChatBudget =
  | "< 200k"
  | "200k – 300k"
  | "300k – 500k"
  | "> 500k";

export type ChatAnswers = {
  recipient: ChatRecipient | "";
  occasion: ChatOccasion | "";
  color: ChatColor | "";
  budget: ChatBudget | "";
};

export type ChatMessage = {
  id: number;
  sender: "bot" | "user";
  text: string;
  whatsappUrl?: string | null;
};

export const suggestedChatQuestions = [
  "Carikan bunga untuk saya",
  "Berapa harga bouquet?",
  "Apakah bisa same-day delivery?",
  "Di mana lokasi Kalerose?",
  "Bagaimana cara custom order?",
];

export const chatQuestions = [
  {
    key: "recipient",
    eyebrow: "Tentang penerima",
    question: "Siapa yang akan menerima bunga ini?",
    helper:
      "Kami akan menyesuaikan karakter rangkaian dengan sosok yang Anda bayangkan.",
    options: ["Laki-laki", "Perempuan", "Keluarga", "Sahabat"],
  },
  {
    key: "occasion",
    eyebrow: "Tentang momennya",
    question: "Momen apa yang ingin Anda buat lebih berkesan?",
    helper: "Setiap perayaan punya bahasa bunga yang berbeda.",
    options: [
      "Graduation",
      "Birthday",
      "Anniversary",
      "Romantic Gesture",
      "Condolence",
    ],
  },
  {
    key: "color",
    eyebrow: "Tentang suasana",
    question: "Nuansa warna mana yang paling terasa tepat?",
    helper:
      "Pilih palet favorit, atau percayakan kejutan kecilnya kepada florist kami.",
    options: [
      "Bold & Romantic Maroon",
      "Soft Pastel / Nude",
      "Fresh Green & White",
      "Pilihan Florist",
    ],
  },
  {
    key: "budget",
    eyebrow: "Tentang anggaran",
    question: "Berapa kisaran budget yang sudah disiapkan?",
    helper:
      "Kami akan mencari pilihan katalog yang paling mendekati kisaran Anda.",
    options: ["< 200k", "200k – 300k", "300k – 500k", "> 500k"],
  },
] as const;

export const products: Product[] = [
  {
    name: "Blushing Poetry",
    priceType: "fixed",
    price: 485000,
    occasion: "Fresh Flower",
    image:
      "https://images.unsplash.com/photo-1620752379460-d4adfe02a5ce?auto=format&fit=crop&w=900&q=85",
    alt: "Soft pink roses and white flowers arranged as a bouquet",
    isAvailable: true,
  },
  {
    name: "Garden No. 04",
    priceType: "adjustable",
    price: 650000,
    occasion: "Special Arrangement",
    image:
      "https://images.unsplash.com/photo-1558879787-4c4aea1fbb83?auto=format&fit=crop&w=900&q=85",
    alt: "Lush seasonal flowers arranged in a white vase",
    isAvailable: true,
  },
  {
    name: "Tender Gesture",
    priceType: "fixed",
    price: 395000,
    occasion: "Fresh Flower",
    image:
      "https://images.unsplash.com/photo-1659519677228-4ae11f3f79d7?auto=format&fit=crop&w=900&q=85",
    alt: "Person holding a delicate hand-tied flower bouquet",
    isAvailable: true,
  },
  {
    name: "Velvet Evening",
    priceType: "by_request",
    price: null,
    occasion: "Special Arrangement",
    image:
      "https://images.unsplash.com/photo-1771099077123-e9795202de0c?auto=format&fit=crop&w=900&q=85",
    alt: "Dark red orchids and roses in a dramatic arrangement",
    isAvailable: true,
  },
  {
    name: "Wild at Heart",
    priceType: "fixed",
    price: 550000,
    occasion: "Artificial Flower",
    image:
      "https://images.unsplash.com/photo-1571122854398-605c5e803028?auto=format&fit=crop&w=900&q=85",
    alt: "Natural hand-tied bouquet with varied seasonal flowers",
    isAvailable: true,
  },
  {
    name: "Amour Rouge",
    priceType: "fixed",
    price: 890000,
    occasion: "Fresh Flower",
    image:
      "https://images.unsplash.com/photo-1571122102332-438c2842d3e1?auto=format&fit=crop&w=900&q=85",
    alt: "Deep red and green flowers arranged in a vase",
    isAvailable: true,
  },
  {
    name: "Sunday Light",
    priceType: "adjustable",
    price: null,
    occasion: "Artificial Flower",
    image:
      "https://images.unsplash.com/photo-1601753016831-a7d97aaf16ab?auto=format&fit=crop&w=900&q=85",
    alt: "Airy pink and white flowers with green foliage",
    isAvailable: true,
  },
  {
    name: "Lemon Reverie",
    priceType: "fixed",
    price: 725000,
    occasion: "Fresh Flower",
    image:
      "https://images.unsplash.com/photo-1786282457674-5998b3581d67?auto=format&fit=crop&w=900&q=85",
    alt: "Yellow tulips and carnations arranged against a dark background",
    isAvailable: true,
  },
];

export type WorkshopPriceTier = {
  id: string;
  flowerType: string;
  participantType: "Adult" | "Kids";
  price: string;
  unit: string;
};

export type WorkshopItem = {
  id?: string;
  title: string;
  date: string;
  rawDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  category?: string;
  quotaMax?: number | null;
  quotaFilled?: number;
  price?: number;
  priceTiers?: WorkshopPriceTier[];
  isFlexibleSchedule?: boolean;
  image: string;
  alt: string;
};

export const workshops: WorkshopItem[] = [
  {
    title: "Mother's Day Special: Blooms for Mom",
    date: "22 December 2026",
    image:
      "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=85",
    alt: "Mother and daughter arranging pastel roses together in a floral class",
  },
  {
    title: "Table Flowers & Slow Brunch",
    date: "08 June 2025",
    image:
      "https://images.unsplash.com/photo-1758402633659-0aa5bdea7b89?auto=format&fit=crop&w=1200&q=85",
    alt: "People arranging flowers together around a workshop table",
  },
];

export const eventMoments = [
  {
    image:
      "https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&w=1800&q=85",
    alt: "Guests crafting with fresh greenery around a workshop table",
    title: "Gathering around flowers",
    detail: "Kalerose Botanical Workshop · Surabaya",
  },
  {
    image:
      "https://images.unsplash.com/photo-1708519655503-f8b8a08bdf35?auto=format&fit=crop&w=1800&q=85",
    alt: "Participants trimming flower stems with scissors",
    title: "Learning by hand",
    detail: "Hand-tied bouquet session · May 2025",
  },
  {
    image:
      "https://images.unsplash.com/photo-1758402633659-0aa5bdea7b89?auto=format&fit=crop&w=1800&q=85",
    alt: "People arranging flowers and sharing food at a long table",
    title: "Flowers, food, and conversation",
    detail: "Table flowers & slow brunch · June 2025",
  },
  {
    image:
      "https://images.unsplash.com/photo-1685990063912-7f7bb46d39bf?auto=format&fit=crop&w=1800&q=85",
    alt: "A group gathered around a table filled with flowers",
    title: "A table in full bloom",
    detail: "Community floral class · Surabaya",
  },
  {
    image:
      "https://images.unsplash.com/photo-1709294728705-d107d3b4f2d3?auto=format&fit=crop&w=1800&q=85",
    alt: "Workshop guests placing flowers into a vase",
    title: "Making something personal",
    detail: "Seasonal arrangement session · Kalerose",
  },
];

export const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export const PRODUCTS_STORAGE_KEY = "kalerose_products_v2";

export function getStoredProducts(): Product[] {
  if (typeof window === "undefined") return products;
  try {
    const raw = window.localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return products;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : products;
  } catch {
    return products;
  }
}

export function saveStoredProducts(updatedProducts: Product[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    PRODUCTS_STORAGE_KEY,
    JSON.stringify(updatedProducts)
  );
  window.dispatchEvent(new Event("kalerose:products-updated"));
}

export function formatProductPrice(
  product: Pick<Product, "priceType" | "price">
): string {
  if (product.priceType === "by_request") {
    return "Harga menyesuaikan, tanya admin";
  }

  if (product.priceType === "adjustable") {
    return product.price !== null && product.price > 0
      ? `Mulai dari ${rupiah.format(product.price)} · Harga menyesuaikan, tanya admin`
      : "Harga menyesuaikan, tanya admin";
  }

  return product.price !== null ? rupiah.format(product.price) : "-";
}