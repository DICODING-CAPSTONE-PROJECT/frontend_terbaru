import { getAuthHeaders } from "./authService";

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const API_BASE_URL = RAW_BASE_URL.endsWith("/api/v1") ? RAW_BASE_URL : `${RAW_BASE_URL}/api/v1`;
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, "");

export const EVENTS_UPDATED_EVENT = "kalerose:events-updated";
export const FLOWER_TYPES_KEY = "kalerose_flower_types_v1";
export const defaultFlowerTypes: string[] = ["Fresh Flower", "Artificial"];

export type EventCategory = "Harian" | "Bulanan" | "Event" | "Private Class";
export type ParticipantType = "Adult" | "Kids";

export interface PriceTier {
  id: string;
  flowerType: string;
  participantType: ParticipantType;
  price: string;
  unit: string;
}

export interface EventApiRecord {
  id: string;
  title: string;
  event_type: EventCategory;
  event_date: string | null;
  start_time: string | null;
  end_time: string | null;
  quota_max: number | null;
  quota_filled: number;
  price: number;
  price_tiers: PriceTier[];
  is_flexible_schedule: boolean;
  image_url: string | null;
}

export interface EventPayload {
  title: string;
  event_type: EventCategory;
  event_date: string | null;
  start_time: string | null;
  end_time: string | null;
  quota_max: number | null;
  price: number;
  price_tiers?: PriceTier[];
  is_flexible_schedule?: boolean;
  image_url?: string | null;
}

export interface ParticipantApiRecord {
  id: string;
  event_id: string;
  event_title?: string;
  participant_name: string;
  email: string;
  whatsapp: string;
  ticket_qty: number;
  flower_type?: string | null;
  participant_type?: string | null;
  selected_price?: string | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  notes?: string | null;
  payment_status: "Paid" | "Pending" | "Failed";
  registration_date: string;
}

export interface RegisterParticipantPayload {
  event_id?: string | null;
  event_title?: string | null;
  participant_name: string;
  email: string;
  whatsapp: string;
  ticket_qty: number;
  flower_type?: string | null;
  participant_type?: string | null;
  selected_price?: string | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  notes?: string | null;
  is_consent_given: boolean;
}

export function getFlowerTypes(): string[] {
  if (typeof window === "undefined") return defaultFlowerTypes;
  try {
    const raw = window.localStorage.getItem(FLOWER_TYPES_KEY);
    if (!raw) return defaultFlowerTypes;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultFlowerTypes;
  } catch {
    return defaultFlowerTypes;
  }
}

export function saveFlowerTypes(types: string[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FLOWER_TYPES_KEY, JSON.stringify(types));
  window.dispatchEvent(new Event(EVENTS_UPDATED_EVENT));
}

export function normalizeBackendDate(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = Date.parse(trimmed);
  if (Number.isFinite(parsed)) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(parsed));
  }
  return trimmed.slice(0, 10);
}

export function normalizeWallTime(raw: unknown, fallback = "10:00"): string {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const match = raw.trim().match(/^(\d{2}:\d{2})/);
  return match ? match[1] : fallback;
}

export function normalizePriceTiers(raw: unknown): PriceTier[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item, idx) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id : `tier-${idx}`,
      flowerType:
        typeof item.flowerType === "string" && item.flowerType.trim()
          ? item.flowerType.trim()
          : "Fresh Flower",
      participantType: (item.participantType === "Kids" ? "Kids" : "Adult") as ParticipantType,
      price: typeof item.price === "string" ? item.price.trim() : String(item.price ?? ""),
      unit: typeof item.unit === "string" && item.unit.trim() ? item.unit.trim() : "/pax",
    }))
    .filter((tier) => tier.price.length > 0);
}

export function resolveEventImageUrl(rawImage: unknown): string | undefined {
  if (typeof rawImage !== "string" || !rawImage.trim()) return undefined;
  const trimmed = rawImage.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${BACKEND_ORIGIN}${normalizedPath}`;
}

function normalizeEventType(raw: unknown): EventCategory {
  if (raw === "Harian" || raw === "Bulanan" || raw === "Event" || raw === "Private Class") {
    return raw;
  }
  return "Event";
}

function normalizeEventRecord(raw: Record<string, unknown>): EventApiRecord {
  const eventType = normalizeEventType(raw.event_type);
  const isFlexible = Boolean(raw.is_flexible_schedule) || eventType === "Private Class";
  const rawDate = typeof raw.event_date === "string" && raw.event_date.trim()
    ? normalizeBackendDate(raw.event_date)
    : null;
  const rawStart = typeof raw.start_time === "string" && raw.start_time.trim()
    ? normalizeWallTime(raw.start_time, "10:00")
    : null;
  const rawEnd = typeof raw.end_time === "string" && raw.end_time.trim()
    ? normalizeWallTime(raw.end_time, "13:00")
    : null;
  const rawQuota =
    raw.quota_max === null || raw.quota_max === undefined || raw.quota_max === ""
      ? null
      : Number(raw.quota_max);

  return {
    id: String(raw.id ?? ""),
    title: String(raw.title ?? ""),
    event_type: eventType,
    event_date: isFlexible ? null : rawDate,
    start_time: isFlexible ? null : rawStart,
    end_time: isFlexible ? null : rawEnd,
    quota_max: Number.isFinite(rawQuota) && (rawQuota as number) > 0 ? (rawQuota as number) : null,
    quota_filled: Math.max(0, Number(raw.quota_filled ?? 0) || 0),
    price: Math.max(0, Number(raw.price ?? 0) || 0),
    price_tiers: normalizePriceTiers(raw.price_tiers),
    is_flexible_schedule: isFlexible,
    image_url: typeof raw.image_url === "string" && raw.image_url.trim() ? raw.image_url.trim() : null,
  };
}

function normalizeParticipantRecord(raw: Record<string, unknown>): ParticipantApiRecord {
  const status =
    raw.payment_status === "Paid" || raw.payment_status === "Failed"
      ? raw.payment_status
      : "Pending";
  return {
    id: String(raw.id ?? ""),
    event_id: String(raw.event_id ?? ""),
    event_title: typeof raw.event_title === "string" ? raw.event_title : undefined,
    participant_name: String(raw.participant_name ?? ""),
    email: String(raw.email ?? ""),
    whatsapp: String(raw.whatsapp ?? ""),
    ticket_qty: Math.max(1, Number(raw.ticket_qty ?? 1) || 1),
    flower_type: typeof raw.flower_type === "string" ? raw.flower_type : null,
    participant_type: typeof raw.participant_type === "string" ? raw.participant_type : null,
    selected_price: typeof raw.selected_price === "string" ? raw.selected_price : null,
    preferred_date:
      typeof raw.preferred_date === "string" && raw.preferred_date.trim()
        ? normalizeBackendDate(raw.preferred_date)
        : null,
    preferred_time:
      typeof raw.preferred_time === "string" && raw.preferred_time.trim()
        ? normalizeWallTime(raw.preferred_time, "")
        : null,
    notes: typeof raw.notes === "string" ? raw.notes : null,
    payment_status: status,
    registration_date: normalizeBackendDate(raw.registration_date) || new Date().toISOString().slice(0, 10),
  };
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (typeof body?.message === "string" && body.message) ||
        (typeof body?.error === "string" && body.error) ||
        `Permintaan gagal (HTTP ${res.status}).`
    );
  }
  return body.data as T;
}

function notifyEventsUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENTS_UPDATED_EVENT));
  }
}

export const eventService = {
  getAll: async (signal?: AbortSignal): Promise<EventApiRecord[]> => {
    const res = await fetch(`${API_BASE_URL}/events`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    });
    const rows = await parseJsonResponse<Array<Record<string, unknown>>>(res);
    return Array.isArray(rows) ? rows.map(normalizeEventRecord) : [];
  },

  create: async (payload: EventPayload): Promise<EventApiRecord> => {
    const res = await fetch(`${API_BASE_URL}/events`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const row = await parseJsonResponse<Record<string, unknown>>(res);
    notifyEventsUpdated();
    return normalizeEventRecord(row);
  },

  update: async (id: string, payload: EventPayload): Promise<EventApiRecord> => {
    const res = await fetch(`${API_BASE_URL}/events/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const row = await parseJsonResponse<Record<string, unknown>>(res);
    notifyEventsUpdated();
    return normalizeEventRecord(row);
  },

  remove: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/events/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    await parseJsonResponse<unknown>(res);
    notifyEventsUpdated();
  },

  getParticipants: async (signal?: AbortSignal): Promise<ParticipantApiRecord[]> => {
    const res = await fetch(`${API_BASE_URL}/events/participants`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
      signal,
    });
    const rows = await parseJsonResponse<Array<Record<string, unknown>>>(res);
    return Array.isArray(rows) ? rows.map(normalizeParticipantRecord) : [];
  },

  registerParticipant: async (
    payload: RegisterParticipantPayload
  ): Promise<ParticipantApiRecord> => {
    const res = await fetch(`${API_BASE_URL}/events/participants`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const row = await parseJsonResponse<Record<string, unknown>>(res);
    notifyEventsUpdated();
    return normalizeParticipantRecord(row);
  },

  updateParticipantPayment: async (
    id: string,
    paymentStatus: "Paid" | "Pending" | "Failed"
  ): Promise<void> => {
    const res = await fetch(
      `${API_BASE_URL}/events/participants/${encodeURIComponent(id)}/payment`,
      {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ payment_status: paymentStatus }),
      }
    );
    await parseJsonResponse<unknown>(res);
  },

  removeParticipant: async (id: string): Promise<void> => {
    const res = await fetch(
      `${API_BASE_URL}/events/participants/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(),
      }
    );
    await parseJsonResponse<unknown>(res);
    notifyEventsUpdated();
  },
};
