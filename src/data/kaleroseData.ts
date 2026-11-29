export type Product = {
  id?: string;
  name: string;
  price: number;
  occasion: "Birthday" | "Romance" | "Celebration";
  image: string;
  alt: string;
  soldOut?: boolean;
};

export type Recipient = "Perempuan" | "Laki-laki";
export type RecommendationOccasion = Product["occasion"] | "Just Because";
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
    price: 485000,
    occasion: "Romance",
    image:
      "https://images.unsplash.com/photo-1620752379460-d4adfe02a5ce?auto=format&fit=crop&w=900&q=85",
    alt: "Soft pink roses and white flowers arranged as a bouquet",
  },
  {
    name: "Garden No. 04",
    price: 650000,
    occasion: "Celebration",
    image:
      "https://images.unsplash.com/photo-1558879787-4c4aea1fbb83?auto=format&fit=crop&w=900&q=85",
    alt: "Lush seasonal flowers arranged in a white vase",
  },
  {
    name: "Tender Gesture",
    price: 395000,
    occasion: "Birthday",
    image:
      "https://images.unsplash.com/photo-1659519677228-4ae11f3f79d7?auto=format&fit=crop&w=900&q=85",
    alt: "Person holding a delicate hand-tied flower bouquet",
  },
  {
    name: "Velvet Evening",
    price: 780000,
    occasion: "Romance",
    image:
      "https://images.unsplash.com/photo-1771099077123-e9795202de0c?auto=format&fit=crop&w=900&q=85",
    alt: "Dark red orchids and roses in a dramatic arrangement",
  },
  {
    name: "Wild at Heart",
    price: 550000,
    occasion: "Birthday",
    image:
      "https://images.unsplash.com/photo-1571122854398-605c5e803028?auto=format&fit=crop&w=900&q=85",
    alt: "Natural hand-tied bouquet with varied seasonal flowers",
  },
  {
    name: "Amour Rouge",
    price: 890000,
    occasion: "Romance",
    image:
      "https://images.unsplash.com/photo-1571122102332-438c2842d3e1?auto=format&fit=crop&w=900&q=85",
    alt: "Deep red and green flowers arranged in a vase",
  },
  {
    name: "Sunday Light",
    price: 425000,
    occasion: "Celebration",
    image:
      "https://images.unsplash.com/photo-1601753016831-a7d97aaf16ab?auto=format&fit=crop&w=900&q=85",
    alt: "Airy pink and white flowers with green foliage",
  },
  {
    name: "Lemon Reverie",
    price: 725000,
    occasion: "Birthday",
    image:
      "https://images.unsplash.com/photo-1786282457674-5998b3581d67?auto=format&fit=crop&w=900&q=85",
    alt: "Yellow tulips and carnations arranged against a dark background",
  },
];

export const workshops = [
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