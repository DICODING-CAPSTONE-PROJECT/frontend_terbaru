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