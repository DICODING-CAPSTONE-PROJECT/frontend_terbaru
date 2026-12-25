import { apiBase, BackendApiError, getStoredBackendToken } from "./backend-api.service";
import type { EventRecord } from "./event.service";
import { isCalendarDate, nonEmptyText, positiveInteger, readDirectory } from "./operational-transport";

export interface ParticipantRecord {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  registeredOn: string;
  tickets: number;
  flowerType?: string | null;
  participantType?: string | null;
  selectedPrice?: string | null;
  preferredDate?: string | null;
  preferredTime?: string | null;
  notes?: string | null;
  paymentStatus: "Paid" | "Pending" | "Failed";
}

interface BackendParticipant {
  id: string;
  event_id: string;
  participant_name: string;
  email: string;
  whatsapp: string;
  registration_date?: string | null;
  consent_at?: string | null;
  created_at?: string | null;
  ticket_qty: number | string;
  flower_type?: string | null;
  participant_type?: string | null;
  selected_price?: string | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  notes?: string | null;
  payment_status?: ParticipantRecord["paymentStatus"] | null;
}

function parseIsoDate(raw: unknown): string | undefined {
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

export function decodeParticipant(record: unknown): ParticipantRecord {
  const participant = record as Partial<BackendParticipant> | null;
  const date =
    parseIsoDate(participant?.registration_date) ??
    parseIsoDate(participant?.consent_at) ??
    parseIsoDate(participant?.created_at) ??
    new Date().toISOString().slice(0, 10);

  const qty =
    typeof participant?.ticket_qty === "string"
      ? Number.parseInt(participant.ticket_qty, 10)
      : participant?.ticket_qty;

  const status: ParticipantRecord["paymentStatus"] =
    participant?.payment_status === "Paid" ||
    participant?.payment_status === "Pending" ||
    participant?.payment_status === "Failed"
      ? participant.payment_status
      : "Pending";

  if (
    !participant ||
    !nonEmptyText(participant.id) ||
    !nonEmptyText(participant.event_id) ||
    !nonEmptyText(participant.participant_name) ||
    !nonEmptyText(participant.email) ||
    !nonEmptyText(participant.whatsapp) ||
    !isCalendarDate(date) ||
    !positiveInteger(qty)
  ) {
    throw new Error("Data peserta tidak valid.");
  }

  return {
    id: participant.id,
    eventId: participant.event_id,
    name: participant.participant_name,
    email: participant.email,
    phone: participant.whatsapp,
    registeredOn: date,
    tickets: qty,
    flowerType: typeof participant.flower_type === "string" ? participant.flower_type : null,
    participantType:
      typeof participant.participant_type === "string" ? participant.participant_type : null,
    selectedPrice:
      typeof participant.selected_price === "string" ? participant.selected_price : null,
    preferredDate: parseIsoDate(participant.preferred_date) ?? null,
    preferredTime:
      typeof participant.preferred_time === "string" && participant.preferred_time.trim()
        ? participant.preferred_time.trim().slice(0, 5)
        : null,
    notes: typeof participant.notes === "string" ? participant.notes : null,
    paymentStatus: status,
  };
}

export async function readParticipants(events: EventRecord[], signal: AbortSignal) {
  const result = await readDirectory("participants", decodeParticipant, signal);
  if (result.state !== "ready") return result;
  const eventIds = new Set(events.map((event) => event.id));
  const participantIds = new Set(result.records.map((participant) => participant.id));
  if (
    participantIds.size !== result.records.length ||
    result.records.some((participant) => !eventIds.has(participant.eventId))
  ) {
    throw new Error("Relasi peserta dan acara tidak valid.");
  }
  return result;
}

async function participantMutation(
  path: string,
  method: "PUT" | "DELETE",
  body?: Record<string, unknown>,
): Promise<void> {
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
    | { message?: unknown; error?: unknown }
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
}

export async function updateParticipantPaymentStatus(
  id: string,
  paymentStatus: ParticipantRecord["paymentStatus"],
): Promise<void> {
  await participantMutation(`/events/participants/${encodeURIComponent(id)}/payment`, "PUT", {
    payment_status: paymentStatus,
  });
}

export async function deleteParticipantRecord(id: string): Promise<void> {
  await participantMutation(`/events/participants/${encodeURIComponent(id)}`, "DELETE");
}