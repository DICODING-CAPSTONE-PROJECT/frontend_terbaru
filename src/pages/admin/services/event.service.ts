import { isCalendarDate, nonEmptyText, positiveInteger, readDirectory } from "./operational-transport";

export interface EventRecord {
  id: string;
  title: string;
  category: "Harian" | "Bulanan";
  date: string;
  schedule: string;
  quota: number;
  filled: number;
  price: number;
}

interface BackendEvent {
  id: string;
  title: string;
  event_type: EventRecord["category"];
  event_date: string;
  start_time: string;
  end_time: string;
  quota_max: number | string;
  quota_filled?: number | string | null;
  price: number | string;
}

const wallClock = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/;

const nonNegativeInteger = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

function parseEventDate(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  const datePart = trimmed.slice(0, 10);
  if (isCalendarDate(datePart)) return datePart;
  const parsed = Date.parse(trimmed);
  if (Number.isFinite(parsed)) {
    const iso = new Date(parsed).toISOString().slice(0, 10);
    if (isCalendarDate(iso)) return iso;
  }
  return undefined;
}

function toInt(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number.parseInt(value.trim(), 10);
  }
  return undefined;
}

export function decodeEvent(record: unknown): EventRecord {
  const event = record as Partial<BackendEvent> | null;
  const date = parseEventDate(event?.event_date);
  const quotaMax = toInt(event?.quota_max);
  const quotaFilled = event?.quota_filled == null ? 0 : toInt(event?.quota_filled);
  const price = toInt(event?.price);

  if (
    !event ||
    !nonEmptyText(event.id) ||
    !nonEmptyText(event.title) ||
    (event.event_type !== "Harian" && event.event_type !== "Bulanan") ||
    !isCalendarDate(date) ||
    typeof event.start_time !== "string" ||
    !wallClock.test(event.start_time) ||
    typeof event.end_time !== "string" ||
    !wallClock.test(event.end_time) ||
    !positiveInteger(quotaMax) ||
    !nonNegativeInteger(quotaFilled) ||
    quotaFilled > quotaMax ||
    !nonNegativeInteger(price)
  ) {
    throw new Error("Data acara tidak valid.");
  }

  return {
    id: event.id,
    title: event.title,
    category: event.event_type,
    date,
    schedule: event.start_time.slice(0, 5) + "–" + event.end_time.slice(0, 5),
    quota: quotaMax,
    filled: quotaFilled,
    price,
  };
}

export async function readEvents(signal: AbortSignal) {
  const result = await readDirectory("events", decodeEvent, signal);
  if (result.state === "ready" && new Set(result.records.map((event) => event.id)).size !== result.records.length) {
    throw new Error("Identitas acara ganda.");
  }
  return result;
}