import {
  normalizePriceTiers,
  type EventCategory,
  type PriceTier,
} from "../../../services/eventService";
import { apiBase, BackendApiError, getStoredBackendToken } from "./backend-api.service";
import { isCalendarDate, nonEmptyText, readDirectory } from "./operational-transport";

export type { EventCategory, PriceTier };

export interface EventRecord {
  id: string;
  title: string;
  category: EventCategory;
  date: string | null;
  schedule: string;
  startTime: string | null;
  endTime: string | null;
  quota: number | null;
  filled: number;
  price: number;
  priceTiers: PriceTier[];
  isFlexibleSchedule: boolean;
  imageUrl?: string | null;
}

export interface SaveEventInput {
  title: string;
  category: EventCategory;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  quota: number | null;
  price: number;
  priceTiers?: PriceTier[];
  isFlexibleSchedule?: boolean;
  imageUrl?: string | null;
}

interface BackendEvent {
  id: string;
  title: string;
  event_type: EventCategory;
  event_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  quota_max?: number | string | null;
  quota_filled?: number | string | null;
  price: number | string;
  price_tiers?: unknown;
  is_flexible_schedule?: boolean | null;
  image_url?: string | null;
}

const wallClock = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/;

const nonNegativeInteger = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

function parseEventDate(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const trimmed = raw.trim();
  if (isCalendarDate(trimmed)) return trimmed;
  const parsed = Date.parse(trimmed);
  if (Number.isFinite(parsed)) {
    const jakartaDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(parsed));
    if (isCalendarDate(jakartaDate)) return jakartaDate;
  }
  return null;
}

function toInt(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number.parseInt(value.trim(), 10);
  }
  return undefined;
}

function isValidCategory(value: unknown): value is EventCategory {
  return (
    value === "Harian" ||
    value === "Bulanan" ||
    value === "Event" ||
    value === "Private Class"
  );
}

export function decodeEvent(record: unknown): EventRecord {
  const event = record as Partial<BackendEvent> | null;
  if (!event || !nonEmptyText(event.id) || !nonEmptyText(event.title)) {
    throw new Error("Data acara tidak valid.");
  }

  const category: EventCategory = isValidCategory(event.event_type) ? event.event_type : "Event";
  const isFlexible = Boolean(event.is_flexible_schedule) || category === "Private Class";
  const date = isFlexible ? null : parseEventDate(event.event_date);
  const startRaw =
    !isFlexible && typeof event.start_time === "string" && wallClock.test(event.start_time)
      ? event.start_time.slice(0, 5)
      : null;
  const endRaw =
    !isFlexible && typeof event.end_time === "string" && wallClock.test(event.end_time)
      ? event.end_time.slice(0, 5)
      : null;

  const rawQuota = event.quota_max == null || event.quota_max === "" ? null : toInt(event.quota_max);
  const quotaMax = rawQuota !== undefined && rawQuota !== null && rawQuota > 0 ? rawQuota : null;
  const quotaFilled = event.quota_filled == null ? 0 : (toInt(event.quota_filled) ?? 0);
  const price = toInt(event.price) ?? 0;

  if (!nonNegativeInteger(quotaFilled) || !nonNegativeInteger(price)) {
    throw new Error("Data acara tidak valid.");
  }

  return {
    id: event.id,
    title: event.title,
    category,
    date,
    schedule: isFlexible
      ? "Flexible"
      : startRaw && endRaw
        ? `${startRaw}–${endRaw}`
        : "10:00–13:00",
    startTime: startRaw,
    endTime: endRaw,
    quota: quotaMax,
    filled: quotaFilled,
    price,
    priceTiers: normalizePriceTiers(event.price_tiers),
    isFlexibleSchedule: isFlexible,
    imageUrl:
      typeof event.image_url === "string" && event.image_url.trim()
        ? event.image_url.trim()
        : null,
  };
}

export async function readEvents(signal: AbortSignal) {
  const result = await readDirectory("events", decodeEvent, signal);
  if (
    result.state === "ready" &&
    new Set(result.records.map((event) => event.id)).size !== result.records.length
  ) {
    throw new Error("Identitas acara ganda.");
  }
  return result;
}

async function eventMutation<T>(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  body?: Record<string, unknown>,
): Promise<T | undefined> {
  const token = getStoredBackendToken();
  const response = await fetch(`${apiBase()}/api/v1${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "omit",
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json().catch(() => null)) as
    | { status?: unknown; message?: unknown; error?: unknown; data?: unknown }
    | null;

  if (!response.ok) {
    const serverMessage =
      typeof payload?.message === "string"
        ? payload.message
        : typeof payload?.error === "string"
          ? payload.error
          : `Permintaan gagal (HTTP ${response.status}).`;
    throw new BackendApiError(serverMessage, response.status);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("kalerose:events-updated"));
  }

  return payload?.data as T | undefined;
}

export async function createEventRecord(input: SaveEventInput): Promise<EventRecord> {
  const isFlexible = Boolean(input.isFlexibleSchedule) || input.category === "Private Class";
  const raw = await eventMutation<unknown>("/events", "POST", {
    title: input.title,
    event_type: input.category,
    event_date: isFlexible ? null : input.date,
    start_time: isFlexible ? null : input.startTime,
    end_time: isFlexible ? null : input.endTime,
    quota_max: input.quota,
    price: input.price,
    price_tiers: input.priceTiers ?? [],
    is_flexible_schedule: isFlexible,
    image_url: input.imageUrl ?? null,
  });
  return decodeEvent(raw);
}

export async function updateEventRecord(id: string, input: SaveEventInput): Promise<EventRecord> {
  const isFlexible = Boolean(input.isFlexibleSchedule) || input.category === "Private Class";
  const raw = await eventMutation<unknown>(`/events/${encodeURIComponent(id)}`, "PUT", {
    title: input.title,
    event_type: input.category,
    event_date: isFlexible ? null : input.date,
    start_time: isFlexible ? null : input.startTime,
    end_time: isFlexible ? null : input.endTime,
    quota_max: input.quota,
    price: input.price,
    price_tiers: input.priceTiers ?? [],
    is_flexible_schedule: isFlexible,
    image_url: input.imageUrl ?? null,
  });
  return decodeEvent(raw);
}

export async function deleteEventRecord(id: string): Promise<void> {
  await eventMutation<void>(`/events/${encodeURIComponent(id)}`, "DELETE");
}
