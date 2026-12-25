import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { readEvents, type EventRecord } from "./services/event.service";
import {
  deleteParticipantRecord,
  readParticipants,
  updateParticipantPaymentStatus,
  type ParticipantRecord,
} from "./services/participant.service";

const PAGE_SIZE = 10;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatDisplayDate(raw: string): string {
  if (!raw) return "-";
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return raw;
  const [, yyyy, mm, dd] = match;
  return new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd))).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    },
  );
}

function toWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

type DirectoryState =
  | { status: "loading" }
  | { status: "unavailable" | "forbidden" | "error"; message?: string }
  | { status: "ready"; events: EventRecord[]; participants: ParticipantRecord[] };

export default function ParticipantsPage({ route }: { route?: string }) {
  const isApi = import.meta.env.VITE_DATA_SOURCE === "api";
  const [directory, setDirectory] = useState<DirectoryState>({ status: "loading" });
  const [query, setQuery] = useState("");
  const [eventFilter, setEventFilter] = useState(() => {
    const hashQuery = (route ?? window.location.hash).split("?")[1] ?? "";
    const fromHash = new URLSearchParams(hashQuery).get("event") ?? "";
    if (fromHash) return fromHash;
    const saved = sessionStorage.getItem("selectedEventFilter") ?? "";
    if (saved) {
      sessionStorage.removeItem("selectedEventFilter");
      return saved;
    }
    return "";
  });
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ParticipantRecord | null>(null);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const hashQuery = (route ?? window.location.hash).split("?")[1] ?? "";
    const fromHash = new URLSearchParams(hashQuery).get("event");
    if (fromHash !== null) {
      setEventFilter(fromHash);
      setPage(1);
    }
  }, [route]);

  const loadDirectory = useCallback(async (signal?: AbortSignal) => {
    setDirectory({ status: "loading" });
    const controller = signal ? null : new AbortController();
    const activeSignal = signal ?? controller!.signal;
    try {
      const eventsRes = await readEvents(activeSignal);
      if (activeSignal.aborted) return;
      if (eventsRes.state !== "ready") {
        setDirectory({ status: eventsRes.state });
        return;
      }
      const participantsRes = await readParticipants(eventsRes.records, activeSignal);
      if (activeSignal.aborted) return;
      if (participantsRes.state !== "ready") {
        setDirectory({ status: participantsRes.state });
        return;
      }
      setDirectory({
        status: "ready",
        events: eventsRes.records,
        participants: participantsRes.records,
      });
    } catch (err) {
      if (!activeSignal.aborted) {
        setDirectory({
          status: "error",
          message: err instanceof Error ? err.message : "Gagal memuat data peserta.",
        });
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadDirectory(controller.signal);
    return () => controller.abort();
  }, [loadDirectory]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const events = directory.status === "ready" ? directory.events : [];
  const participants = directory.status === "ready" ? directory.participants : [];
  const eventNames = useMemo(
    () => new Map(events.map((event) => [event.id, event.title])),
    [events],
  );

  const activeEventFilter = useMemo(() => {
    if (!eventFilter) return "";
    if (eventNames.has(eventFilter)) return eventFilter;
    const byTitle = events.find(
      (event) => event.title.toLowerCase() === eventFilter.toLowerCase(),
    );
    return byTitle?.id ?? "";
  }, [eventFilter, eventNames, events]);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    return participants.filter(
      (participant) =>
        (!activeEventFilter || participant.eventId === activeEventFilter) &&
        (!needle ||
          `${participant.name} ${participant.email} ${participant.phone} ${participant.flowerType ?? ""}`
            .toLocaleLowerCase("id-ID")
            .includes(needle)),
    );
  }, [participants, activeEventFilter, query]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedParticipants = visible.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const totalTickets = visible.reduce((sum, item) => sum + item.tickets, 0);

  const handlePaymentChange = async (
    participant: ParticipantRecord,
    nextStatus: ParticipantRecord["paymentStatus"],
  ) => {
    if (!isApi || busyId) return;
    setActionError("");
    setBusyId(participant.id);
    try {
      await updateParticipantPaymentStatus(participant.id, nextStatus);
      setDirectory((prev) =>
        prev.status !== "ready"
          ? prev
          : {
              ...prev,
              participants: prev.participants.map((item) =>
                item.id === participant.id ? { ...item, paymentStatus: nextStatus } : item,
              ),
            },
      );
      setNotice(`Status pembayaran ${participant.name} diperbarui menjadi ${nextStatus}.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memperbarui status pembayaran.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteParticipant = async () => {
    if (!deleting || !isApi || busyId) return;
    setActionError("");
    setBusyId(deleting.id);
    try {
      await deleteParticipantRecord(deleting.id);
      setNotice(`${deleting.name} dihapus dari daftar peserta.`);
      setDeleting(null);
      await loadDirectory();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Gagal menghapus peserta.");
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const rows = [
      [
        "Name",
        "Email",
        "WhatsApp",
        "Event",
        "Flower Type",
        "Participant Type",
        "Price",
        "Ticket Qty",
        "Preferred Schedule",
        "Notes",
        "Registration Date",
        "Payment Status",
      ],
      ...visible.map((item) => [
        item.name,
        item.email,
        item.phone,
        eventNames.get(item.eventId) ?? item.eventId,
        item.flowerType ?? "-",
        item.participantType ?? "-",
        item.selectedPrice ? `Rp ${item.selectedPrice}` : "-",
        String(item.tickets),
        item.preferredDate
          ? `${item.preferredDate}${item.preferredTime ? ` ${item.preferredTime}` : ""}`
          : "-",
        item.notes ?? "-",
        item.registeredOn,
        item.paymentStatus,
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "kalerose-event-participants.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="events-manage-scope operational-directory">
      <div className="em-page-header">
        <div>
          <h2 className="em-page-title">Event Participants</h2>
          <p className="em-page-subtitle">
            Track registrations, flower selections, tickets, and payment confirmation.
          </p>
        </div>
        <button
          type="button"
          className="em-outline-button"
          disabled={directory.status !== "ready" || visible.length === 0}
          onClick={exportCsv}
        >
          <Icon name="download" size={17} />
          Export CSV
        </button>
      </div>

      {notice && (
        <div role="status" className="em-toast-inline">
          {notice}
        </div>
      )}
      {actionError && (
        <p role="alert" className="em-modal-error mb-4">
          {actionError}
        </p>
      )}

      <section className="em-panel">
        <div className="em-panel-head">
          <div>
            <h2>Participant Directory</h2>
            <p>{participants.length} registrations across active events</p>
          </div>
          <div className="em-panel-tools">
            <select
              className="em-select-filter em-event-filter"
              aria-label="Filter event"
              value={activeEventFilter}
              disabled={directory.status !== "ready"}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Events</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
            <label className="em-search-box">
              <Icon name="search" size={17} />
              <input
                type="search"
                value={query}
                disabled={directory.status !== "ready"}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search participant..."
              />
            </label>
          </div>
        </div>

        {directory.status !== "ready" && (
          <div
            className="em-state-box"
            role={directory.status === "error" ? "alert" : "status"}
          >
            {directory.status === "loading" && <p>Memuat daftar peserta…</p>}
            {directory.status === "unavailable" && (
              <>
                <h3>Layanan peserta belum terhubung</h3>
                <p>Data peserta tersedia setelah koneksi backend aktif.</p>
              </>
            )}
            {directory.status === "forbidden" && (
              <>
                <h3>Akses data peserta ditolak</h3>
                <p>Periksa kembali sesi login akun admin Anda.</p>
              </>
            )}
            {directory.status === "error" && (
              <>
                <h3>Data peserta gagal dimuat</h3>
                <p>{directory.message || "Pilih Coba lagi untuk memuat ulang."}</p>
              </>
            )}
            {["error", "unavailable"].includes(directory.status) && (
              <button
                type="button"
                className="text-button"
                onClick={() => void loadDirectory()}
              >
                Coba lagi
              </button>
            )}
          </div>
        )}

        {directory.status === "ready" && visible.length === 0 && (
          <div className="em-state-box" role="status">
            <h3>
              {participants.length === 0
                ? "Belum ada pendaftar event"
                : "Tidak ada peserta yang cocok"}
            </h3>
            <p>
              {participants.length === 0
                ? "Pendaftar workshop dari website utama akan tampil di sini."
                : "Ubah pencarian atau atur ulang filter acara."}
            </p>
            {(query || activeEventFilter) && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setEventFilter("");
                  setPage(1);
                }}
              >
                Reset filter
              </button>
            )}
          </div>
        )}

        {directory.status === "ready" && visible.length > 0 && (
          <div className="em-table-wrap" tabIndex={0} role="region" aria-label="Participant Directory">
            <table className="em-table">
              <thead>
                <tr>
                  <th>Participant Name</th>
                  <th>Event &amp; Selection</th>
                  <th>WhatsApp Number</th>
                  <th>Ticket Qty</th>
                  <th>Schedule / Reg Date</th>
                  <th>Payment Status</th>
                  {isApi && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {pagedParticipants.map((participant) => {
                  const waDigits = toWhatsAppDigits(participant.phone);
                  const selectionText = [
                    participant.flowerType,
                    participant.participantType,
                    participant.selectedPrice ? `Rp ${participant.selectedPrice}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <tr key={participant.id}>
                      <td>
                        <div className="em-person">
                          <span>{getInitials(participant.name)}</span>
                          <div>
                            <strong>{participant.name}</strong>
                            <small>{participant.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="em-date-cell">
                          <strong>
                            {eventNames.get(participant.eventId) ?? participant.eventId}
                          </strong>
                          {selectionText && <small>{selectionText}</small>}
                          {participant.notes && (
                            <small style={{ fontStyle: "italic" }}>
                              Note: {participant.notes}
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        {waDigits ? (
                          <a
                            className="em-whatsapp-link"
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>
                              <Icon name="phone" size={13} />
                            </span>
                            {participant.phone}
                          </a>
                        ) : (
                          participant.phone
                        )}
                      </td>
                      <td>
                        <span className="em-ticket-count">{participant.tickets}</span>
                      </td>
                      <td>
                        <div className="em-date-cell">
                          {participant.preferredDate ? (
                            <>
                              <strong>
                                {formatDisplayDate(participant.preferredDate)}
                                {participant.preferredTime ? ` · ${participant.preferredTime}` : ""}
                              </strong>
                              <small>Reg: {formatDisplayDate(participant.registeredOn)}</small>
                            </>
                          ) : (
                            <strong>{formatDisplayDate(participant.registeredOn)}</strong>
                          )}
                        </div>
                      </td>
                      <td>
                        {isApi ? (
                          <select
                            className={`em-payment-select ${participant.paymentStatus.toLowerCase()}`}
                            aria-label={`Payment status for ${participant.name}`}
                            disabled={busyId === participant.id}
                            value={participant.paymentStatus}
                            onChange={(e) =>
                              void handlePaymentChange(
                                participant,
                                e.target.value as ParticipantRecord["paymentStatus"],
                              )
                            }
                          >
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                            <option value="Failed">Failed</option>
                          </select>
                        ) : (
                          <span className={`em-payment-pill ${participant.paymentStatus.toLowerCase()}`}>
                            {participant.paymentStatus}
                          </span>
                        )}
                      </td>
                      {isApi && (
                        <td>
                          <div className="em-action-buttons">
                            <button
                              type="button"
                              className="danger"
                              title="Delete participant"
                              aria-label={`Delete ${participant.name}`}
                              disabled={busyId === participant.id}
                              onClick={() => {
                                setActionError("");
                                setDeleting(participant);
                              }}
                            >
                              <Icon name="trash" size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {directory.status === "ready" && (
          <div className="em-table-footer">
            <p>
              Showing <strong>{pagedParticipants.length}</strong> of{" "}
              <strong>{visible.length}</strong> participants ·{" "}
              <strong>{totalTickets}</strong> ticket(s)
            </p>
            <div>
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {deleting && (
        <div className="em-modal-backdrop" onMouseDown={() => !busyId && setDeleting(null)}>
          <div
            className="em-modal em-modal-confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="em-del-part-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="em-modal-head">
              <div>
                <span className="em-eyebrow">REMOVE PARTICIPANT</span>
                <h2 id="em-del-part-title">Remove "{deleting.name}"?</h2>
                <p>
                  This will cancel {deleting.tickets} ticket(s) and return the seat quota to the
                  event.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                disabled={Boolean(busyId)}
                onClick={() => setDeleting(null)}
              >
                <Icon name="x" />
              </button>
            </div>
            <div className="em-modal-actions px-6">
              <button
                type="button"
                className="em-secondary-button"
                disabled={Boolean(busyId)}
                onClick={() => setDeleting(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="em-primary-button"
                disabled={Boolean(busyId)}
                onClick={() => void handleDeleteParticipant()}
              >
                {busyId ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
