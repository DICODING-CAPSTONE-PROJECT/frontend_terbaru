import api from './api';
import type { ChatAnswers, PriceType, Product } from '../data/kaleroseData';

export type RecommendMatchType = 'exact' | 'nearest_price' | 'relaxed';

export interface RecommendationResult {
  products: Product[];
  matchType: RecommendMatchType;
}

const BACKEND_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

function resolveImageUrl(rawImage: unknown): string {
  if (typeof rawImage !== 'string' || !rawImage.trim()) {
    return '/images/kalerose-logo-black.png';
  }
  const trimmed = rawImage.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${BACKEND_ORIGIN}${normalizedPath}`;
}

function normalizeProduct(raw: Record<string, unknown>): Product {
  const rawPriceType = raw?.priceType ?? raw?.price_type;
  let priceType: PriceType = 'fixed';
  if (rawPriceType === 'adjustable' || rawPriceType === 'by_request') {
    priceType = rawPriceType;
  } else if (raw?.price === null || raw?.price === undefined || raw?.price === '') {
    priceType = 'by_request';
  }

  return {
    id: raw?.id !== undefined && raw?.id !== null ? String(raw.id) : undefined,
    name: String(raw?.name ?? 'Untitled Bouquet'),
    priceType,
    price:
      raw?.price !== null && raw?.price !== undefined && raw?.price !== ''
        ? Number(raw.price)
        : null,
    occasion: String(raw?.category ?? raw?.occasion ?? 'Fresh Flower'),
    image: resolveImageUrl(raw?.image ?? raw?.image_url ?? raw?.imageUrl),
    alt: String(raw?.alt ?? raw?.description ?? raw?.name ?? 'Kalerose Bouquet'),
    isAvailable: Boolean(raw?.isAvailable ?? raw?.is_available ?? true),
  };
}

export function parseBudgetRange(budgetLabel: string): {
  min: number;
  max: number;
  target: number;
} | null {
  const normalized = budgetLabel.toLowerCase().replace(/\./g, '').trim();
  if (!normalized) return null;

  // Contoh: "Under 300k", "< 300k", "Di bawah 500k"
  const underMatch = normalized.match(/(?:under|di bawah|<)\s*(\d+)\s*k?/);
  if (underMatch) {
    const val = Number(underMatch[1]) * (normalized.includes('k') ? 1000 : 1);
    return { min: 0, max: val, target: val };
  }

  // Contoh: "300k - 500k" atau "500k–700k"
  const rangeMatch = normalized.match(/(\d+)\s*k?\s*[-–]\s*(\d+)\s*k?/);
  if (rangeMatch) {
    const mult = normalized.includes('k') ? 1000 : 1;
    const min = Number(rangeMatch[1]) * mult;
    const max = Number(rangeMatch[2]) * mult;
    return { min, max, target: Math.round((min + max) / 2) };
  }

  // Contoh: "Above 700k", "> 1000k"
  const aboveMatch = normalized.match(/(?:above|di atas|>)\s*(\d+)\s*k?/);
  if (aboveMatch) {
    const val = Number(aboveMatch[1]) * (normalized.includes('k') ? 1000 : 1);
    return { min: val, max: Number.MAX_SAFE_INTEGER, target: val };
  }

  return null;
}

export const productService = {
  getAll: async (params?: Record<string, unknown>): Promise<Product[]> => {
    const { data } = await api.get('/api/v1/products', { params });
    const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    return list.map((item) => normalizeProduct(item as Record<string, unknown>));
  },

  getRecommendations: async (
    answers: ChatAnswers,
    limit = 3
  ): Promise<RecommendationResult> => {
    const { data } = await api.post('/api/v1/products/recommend', {
      ...answers,
      limit,
    });
    const result = data?.data ?? data;
    const rawProducts = Array.isArray(result?.products)
      ? result.products
      : Array.isArray(result)
        ? result
        : [];

    const normalized = rawProducts.map((item: Record<string, unknown>) => normalizeProduct(item));
    const budgetRange = parseBudgetRange(answers.budget);

    // Pastikan jika seluruh produk di luar batas budget (mis. di bawah budget minimum),
    // hasil diurutkan dari harga terdekat dan matchType diset 'nearest_price'
    let resolvedMatchType: RecommendMatchType =
      result?.matchType ?? result?.match_type ?? 'exact';

    if (budgetRange && normalized.length > 0) {
      const pricedItems = normalized.filter((p): p is Product & { price: number } => p.price !== null);
      const hasWithinBudget = pricedItems.some(
        (p) => p.price >= budgetRange.min && p.price <= budgetRange.max
      );

      if (!hasWithinBudget && pricedItems.length > 0) {
        resolvedMatchType = 'nearest_price';
        normalized.sort((a, b) => {
          const diffA = a.price !== null ? Math.abs(a.price - budgetRange.target) : Number.MAX_SAFE_INTEGER;
          const diffB = b.price !== null ? Math.abs(b.price - budgetRange.target) : Number.MAX_SAFE_INTEGER;
          return diffA - diffB;
        });
      }
    }

    return {
      products: normalized.slice(0, limit),
      matchType: resolvedMatchType,
    };
  },
};

export async function fetchQuizRecommendations(
  answers: ChatAnswers,
  limit = 3
): Promise<RecommendationResult> {
  return productService.getRecommendations(answers, limit);
}