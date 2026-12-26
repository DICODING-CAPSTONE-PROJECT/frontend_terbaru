import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import {
  getFlowerTypes,
  resolveEventImageUrl,
  saveFlowerTypes,
} from "../../services/eventService";
import {
  createEventRecord,
  deleteEventRecord,
  readEvents,
  updateEventRecord,
  type EventCategory,
  type EventRecord,
  type PriceTier,
  type SaveEventInput,
} from "./services/event.service";

const PAGE_SIZE = 8;
const THUMB_COLORS = ["#c6b2a6", "#a69a8a", "#d9c4bb", "#b9aa99", "#8f9c88"];

function todayJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDisplayDate(inputDate: string | null): string {
  if (!inputDate) return "-";
  const match = inputDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return inputDate;
  const [, yyyy, mm, dd] = match;
  const dateObj = new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd)));
  return dateObj.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatRupiahNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.max(0, Math.round(value)));
}

function normalizeTimeToken(token: string): string | null {
  const clean = token.trim().replace(/\./g, ":");
  const match = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function parseScheduleRange(raw: string): { startTime: string; endTime: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { startTime: "10:00", endTime: "13:00" };
  }
  const parts = trimmed.split(/\s*(?:[-–—]|s\/d)\s*/i);
  if (parts.length !== 2) return null;
  const startTime = normalizeTimeToken(parts[0]);
  const endTime = normalizeTimeToken(parts[1]);
  if (!startTime || !endTime) return null;
  return { startTime, endTime };
}

async function compressBannerImage(file: File): Promise<string> {
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Format gambar harus PNG, JPG, atau WEBP.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran file gambar maksimal 10 MB.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("File gambar tidak dapat dibaca."));
      element.src = objectUrl;
    });

    const maxW = 1200;
    const maxH = 800;
    const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
    const width = Math.max(1, Math.round(img.width * ratio));
    const height = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung pemrosesan gambar.");
    }
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL("image/webp", 0.84);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.84);
    }
    if (dataUrl.length > 3_500_000) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.68);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function FlowerTypesModal({
  flowerTypes,
  onClose,
  onSave,
}: {
  flowerTypes: string[];
  onClose: () => void;
  onSave: (types: string[]) => void;
}) {
  const [items, setItems] = useState<string[]>(flowerTypes);
  const [newType, setNewType] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const handleAdd = () => {
    const trimmed = newType.trim();
    if (!trimmed) return;
    if (items.some((item) => item.toLowerCase() === trimmed.toLowerCase())) return;
    setItems((prev) => [...prev, trimmed]);
    setNewType("");
  };

  const handleSaveEdit = () => {
    if (editingIndex === null) return;
    const trimmed = editingValue.trim();
    if (!trimmed) return;
    setItems((prev) => prev.map((item, i) => (i === editingIndex ? trimmed : item)));
    setEditingIndex(null);
    setEditingValue("");
  };

  const handleDelete = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="em-modal-backdrop" onMouseDown={onClose}>
      <div
        className="em-modal"
        style={{ maxWidth: "480px" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="em-flower-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="em-modal-head">
          <div>
            <span className="em-eyebrow">MASTER DATA</span>
            <h2 id="em-flower-modal-title">Kelola Tipe Bunga</h2>
            <p>Tambah, ubah, atau hapus kategori bunga untuk event.</p>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <input
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              placeholder="Tambah tipe baru (mis. Dried Flower)"
              className="h-10 flex-1 rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#6b1d2f]"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAdd();
                }
              }}
            />
            <button type="button" className="em-primary-button" onClick={handleAdd}>
              + Tambah
            </button>
          </div>

          <div className="flex max-h-60 flex-col gap-2 overflow-y-auto">
            {items.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex min-h-[46px] items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
              >
                {editingIndex === index ? (
                  <>
                    <input
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSaveEdit();
                        } else if (e.key === "Escape") {
                          setEditingIndex(null);
                        }
                      }}
                      className="h-8 flex-1 rounded-md border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs outline-none"
                      autoFocus
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        className="em-primary-button !h-8 !px-3 !text-[10px]"
                        onClick={handleSaveEdit}
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        className="em-secondary-button !h-8 !px-2.5 !text-[10px]"
                        onClick={() => setEditingIndex(null)}
                      >
                        Batal
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-medium text-[var(--foreground)]">{item}</span>
                    <div className="em-action-buttons">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => {
                          setEditingIndex(index);
                          setEditingValue(item);
                        }}
                      >
                        <Icon name="edit" size={14} />
                      </button>
                      <button
                        type="button"
                        className="danger"
                        title="Hapus"
                        disabled={items.length <= 1}
                        onClick={() => handleDelete(index)}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="em-modal-actions px-6">
          <button type="button" className="em-secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="em-primary-button"
            onClick={() => {
              onSave(items);
              onClose();
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function EventModal({
  event,
  flowerTypes,
  busy,
  error,
  onClose,
  onSave,
}: {
  event: EventRecord | null;
  flowerTypes: string[];
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (input: SaveEventInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [category, setCategory] = useState<EventCategory>(event?.category ?? "Event");
  const [date, setDate] = useState(event?.date ?? "");
  const [schedule, setSchedule] = useState(
    event && !event.isFlexibleSchedule && event.startTime && event.endTime
      ? `${event.startTime} – ${event.endTime}`
      : "",
  );
  const [quota, setQuota] = useState(
    event ? (event.quota !== null ? String(event.quota) : "") : "10",
  );
  const [priceTiers, setPriceTiers] = useState<PriceTier[]>(() => {
    if (event?.priceTiers && event.priceTiers.length > 0) return event.priceTiers;
    return [
      {
        id: String(Date.now()),
        flowerType: flowerTypes[0] ?? "Fresh Flower",
        participantType: "Adult",
        price: event ? formatRupiahNumber(event.price) : "",
        unit: "/pax",
      },
    ];
  });
  const [image, setImage] = useState<string | null>(event?.imageUrl ?? null);
  const [fileName, setFileName] = useState<string>("");
  const [localError, setLocalError] = useState<string>("");
  const [readingImage, setReadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isPrivate = category === "Private Class";

  const addPriceTier = () => {
    setPriceTiers((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        flowerType: flowerTypes[0] ?? "Fresh Flower",
        participantType: "Adult",
        price: "",
        unit: "/pax",
      },
    ]);
  };

  const updatePriceTier = <K extends keyof PriceTier>(
    id: string,
    field: K,
    value: PriceTier[K],
  ) => {
    setPriceTiers((prev) =>
      prev.map((tier) => (tier.id === id ? { ...tier, [field]: value } : tier)),
    );
  };

  const removePriceTier = (id: string) => {
    setPriceTiers((prev) => (prev.length > 1 ? prev.filter((tier) => tier.id !== id) : prev));
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLocalError("");
    setReadingImage(true);
    try {
      const compressed = await compressBannerImage(file);
      setFileName(file.name);
      setImage(compressed);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Gagal membaca file banner.");
    } finally {
      setReadingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError("");

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      setLocalError("Judul event minimal 3 karakter.");
      return;
    }

    let parsedDate: string | null = null;
    let startTime: string | null = null;
    let endTime: string | null = null;

    if (!isPrivate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        setLocalError("Pilih tanggal event yang valid.");
        return;
      }
      const parsedSchedule = parseScheduleRange(schedule);
      if (!parsedSchedule) {
        setLocalError("Format jadwal harus HH:MM – HH:MM (contoh: 10:00 – 13:00).");
        return;
      }
      parsedDate = date;
      startTime = parsedSchedule.startTime;
      endTime = parsedSchedule.endTime;
    }

    let parsedQuota: number | null = null;
    if (quota.trim() !== "") {
      const numQuota = Number.parseInt(quota, 10);
      if (!Number.isSafeInteger(numQuota) || numQuota < 1) {
        setLocalError("Kuota peserta minimal 1.");
        return;
      }
      if (event && numQuota < event.filled) {
        setLocalError(`Kuota tidak boleh kurang dari jumlah peserta terdaftar (${event.filled}).`);
        return;
      }
      parsedQuota = numQuota;
    } else if (!isPrivate) {
      setLocalError("Kuota peserta wajib diisi untuk event terjadwal.");
      return;
    }

    const cleanedTiers = priceTiers
      .map((tier) => ({ ...tier, price: tier.price.trim() }))
      .filter((tier) => tier.price.length > 0);
    if (cleanedTiers.length === 0) {
      setLocalError("Masukkan minimal satu opsi harga (contoh: 300.000).");
      return;
    }

    const numericPrices = cleanedTiers
      .map((tier) => Number.parseInt(tier.price.replace(/\D/g, ""), 10))
      .filter((n) => Number.isSafeInteger(n) && n >= 0);

    const lowestPrice = numericPrices.length > 0 ? Math.min(...numericPrices) : 0;

    await onSave({
      title: trimmedTitle,
      category,
      date: parsedDate,
      startTime,
      endTime,
      quota: parsedQuota,
      price: lowestPrice,
      priceTiers: cleanedTiers,
      isFlexibleSchedule: isPrivate,
      imageUrl: image,
    });
  };

  const previewUrl = resolveEventImageUrl(image);
  const displayError = localError || error;

  return (
    <div className="em-modal-backdrop" onMouseDown={() => !busy && onClose()}>
      <div
        className="em-modal"
        style={{ width: "min(760px, 100%)" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="em-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="em-modal-head">
          <div>
            <span className="em-eyebrow">{event ? "EDIT EVENT" : "NEW EVENT"}</span>
            <h2 id="em-modal-title">{event ? "Update Event Details" : "Add New Event"}</h2>
            <p>Fill in the details to publish your Kalerose event.</p>
          </div>
          <button type="button" aria-label="Close modal" disabled={busy} onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="em-form-grid">
            <label className="em-full">
              Event Title
              <input
                required
                minLength={3}
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Daily Flower Class: Flower Bouquet"
              />
            </label>

            <label>
              Category
              <select
                value={category}
                onChange={(e) => {
                  const next = e.target.value as EventCategory;
                  setCategory(next);
                  if (next !== "Private Class" && quota.trim() === "") {
                    setQuota("10");
                  }
                }}
              >
                <option value="Event">Event</option>
                <option value="Private Class">Private Class</option>
                <option value="Harian">Harian</option>
                <option value="Bulanan">Bulanan</option>
              </select>
            </label>

            <label>
              {isPrivate ? "Quota Limit (Optional)" : "Quota Limit"}
              <input
                required={!isPrivate}
                min={Math.max(1, event?.filled ?? 1)}
                type="number"
                value={quota}
                onChange={(e) => setQuota(e.target.value)}
                placeholder={isPrivate ? "Unlimited / Flexible" : "10"}
              />
            </label>

            {isPrivate ? (
              <p className="em-full text-xs text-[var(--muted)]">
                Tanggal dan waktu untuk Private Class ditentukan oleh customer saat pendaftaran.
              </p>
            ) : (
              <>
                <label>
                  Date
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                  />
                </label>

                <label>
                  Schedule
                  <input
                    required
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="10:00 – 13:00"
                  />
                </label>
              </>
            )}

            <div className="em-full">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="em-field-label">
                  Pricing Tiers (Tipe Bunga · Partisipan · Harga · Satuan)
                </span>
                <button
                  type="button"
                  onClick={addPriceTier}
                  className="rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-[11px] font-medium text-[var(--foreground)] hover:border-[#6b1d2f]"
                >
                  + Tambah Harga
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {priceTiers.map((tier) => {
                  const flowerOptions = flowerTypes.includes(tier.flowerType)
                    ? flowerTypes
                    : [tier.flowerType, ...flowerTypes];
                  return (
                    <div
                      key={tier.id}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-[1.4fr_0.9fr_1.2fr_0.8fr_auto] sm:items-center"
                    >
                      <select
                        value={tier.flowerType}
                        onChange={(e) => updatePriceTier(tier.id, "flowerType", e.target.value)}
                      >
                        {flowerOptions.map((ft) => (
                          <option key={ft} value={ft}>
                            {ft}
                          </option>
                        ))}
                      </select>
                      <select
                        value={tier.participantType}
                        onChange={(e) =>
                          updatePriceTier(
                            tier.id,
                            "participantType",
                            e.target.value as "Adult" | "Kids",
                          )
                        }
                      >
                        <option value="Adult">Adult</option>
                        <option value="Kids">Kids</option>
                      </select>
                      <div className="em-price-input">
                        <span>Rp</span>
                        <input
                          required
                          inputMode="numeric"
                          value={tier.price}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, "");
                            updatePriceTier(
                              tier.id,
                              "price",
                              digits ? formatRupiahNumber(Number(digits)) : "",
                            );
                          }}
                          placeholder="300.000"
                        />
                      </div>
                      <input
                        value={tier.unit}
                        onChange={(e) => updatePriceTier(tier.id, "unit", e.target.value)}
                        placeholder="/pax"
                      />
                      {priceTiers.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => removePriceTier(tier.id)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-[var(--border)] text-[#b43c3c]"
                          title="Hapus baris harga"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      ) : (
                        <div className="hidden w-9 sm:block" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="em-full">
              <span className="em-field-label">Banner Image</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <div
                className="em-upload-box"
                onClick={() => !readingImage && fileInputRef.current?.click()}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="Banner preview" className="em-upload-preview" />
                ) : (
                  <span className="em-upload-icon">
                    <Icon name="upload" />
                  </span>
                )}
                <div className="em-upload-copy">
                  <strong>
                    {readingImage
                      ? "Processing image..."
                      : fileName || (previewUrl ? "Banner image uploaded" : "Click to upload banner image")}
                  </strong>
                  <small>PNG, JPG or WEBP (recommended 1200 × 600px)</small>
                </div>
                <div className="em-upload-actions">
                  {previewUrl && (
                    <button
                      type="button"
                      className="em-upload-remove"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImage(null);
                        setFileName("");
                      }}
                    >
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={readingImage}
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    {previewUrl ? "Change" : "Browse"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {displayError && (
            <p role="alert" className="em-modal-error">
              {displayError}
            </p>
          )}

          <div className="em-modal-actions">
            <button
              type="button"
              className="em-secondary-button"
              disabled={busy}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="em-primary-button"
              type="submit"
              disabled={busy || readingImage}
            >
              {busy ? "Saving..." : event ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

type LoadState =
  | { status: "loading" }
  | { status: "unavailable" | "forbidden" | "error"; message?: string }
  | { status: "ready"; events: EventRecord[] };

export default function EventsManagePage() {
  const isApi = import.meta.env.VITE_DATA_SOURCE === "api";
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [flowerTypes, setFlowerTypes] = useState<string[]>(() => getFlowerTypes());
  const [flowerModalOpen, setFlowerModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Events");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<EventRecord | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<EventRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchList = useCallback(async (signal?: AbortSignal) => {
    setLoadState({ status: "loading" });
    const controller = signal ? null : new AbortController();
    const activeSignal = signal ?? controller!.signal;
    try {
      const result = await readEvents(activeSignal);
      if (activeSignal.aborted) return;
      if (result.state === "ready") {
        setLoadState({ status: "ready", events: result.records });
      } else {
        setLoadState({ status: result.state });
      }
    } catch (err) {
      if (!activeSignal.aborted) {
        setLoadState({
          status: "error",
          message: err instanceof Error ? err.message : "Gagal memuat data acara.",
        });
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchList(controller.signal);
    return () => controller.abort();
  }, [fetchList]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const events = loadState.status === "ready" ? loadState.events : [];

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    return events.filter(
      (event) =>
        (category === "All Events" || event.category === category) &&
        (!needle ||
          event.title.toLocaleLowerCase("id-ID").includes(needle) ||
          event.category.toLocaleLowerCase("id-ID").includes(needle)),
    );
  }, [events, category, query]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedEvents = visible.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const today = todayJakarta();
  const upcomingCount = events.filter((event) => !event.isFlexibleSchedule && event.date && event.date >= today).length;
  const totalParticipants = events.reduce((sum, event) => sum + event.filled, 0);

  const handleSaveFlowerTypes = (types: string[]) => {
    setFlowerTypes(types);
    saveFlowerTypes(types);
    setNotice("Daftar tipe bunga berhasil diperbarui.");
  };

  const handleSaveEvent = async (input: SaveEventInput) => {
    setSaving(true);
    setModalError("");
    try {
      if (editing) {
        await updateEventRecord(editing.id, input);
        setNotice(`Event "${input.title}" berhasil diperbarui.`);
      } else {
        await createEventRecord(input);
        setNotice(`Event "${input.title}" berhasil ditambahkan.`);
      }
      setEditing(undefined);
      await fetchList();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Gagal menyimpan event.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleting || saving) return;
    setSaving(true);
    setModalError("");
    try {
      await deleteEventRecord(deleting.id);
      setNotice(`Event "${deleting.title}" berhasil dihapus.`);
      setDeleting(null);
      await fetchList();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Gagal menghapus event.");
    } finally {
      setSaving(false);
    }
  };

  const openParticipantsForEvent = (event: EventRecord) => {
    sessionStorage.setItem("selectedEventFilter", event.id);
    window.location.hash = `participants?event=${encodeURIComponent(event.id)}`;
  };

  return (
    <div className="events-manage-scope operational-directory">
      <div className="em-page-header">
        <div>
          <h2 className="em-page-title">Event Management</h2>
          <p className="em-page-subtitle">
            Create, schedule, and manage your workshops and private classes.
          </p>
        </div>
        {isApi && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="em-secondary-button"
              onClick={() => setFlowerModalOpen(true)}
            >
              Kelola Tipe Bunga
            </button>
            <button
              type="button"
              className="em-primary-button"
              onClick={() => {
                setModalError("");
                setEditing(null);
              }}
            >
              <Icon name="plus" size={18} />
              Create Event
            </button>
          </div>
        )}
      </div>

      {notice && (
        <div role="status" className="em-toast-inline">
          {notice}
        </div>
      )}

      <section className="em-mini-stats" aria-label="Event summary">
        <div>
          <span className="em-mini-icon">
            <Icon name="events" />
          </span>
          <p>
            <strong>{events.length}</strong>
            <small>Total Events</small>
          </p>
        </div>
        <div>
          <span className="em-mini-icon green">
            <Icon name="calendar" />
          </span>
          <p>
            <strong>{upcomingCount}</strong>
            <small>Upcoming</small>
          </p>
        </div>
        <div>
          <span className="em-mini-icon burgundy">
            <Icon name="users" />
          </span>
          <p>
            <strong>{totalParticipants}</strong>
            <small>Total Participants</small>
          </p>
        </div>
      </section>

      <section className="em-panel">
        <div className="em-panel-head">
          <div>
            <h2>Event List</h2>
            <p>All Kalerose events and private classes</p>
          </div>
          <div className="em-panel-tools">
            <label className="em-search-box">
              <Icon name="search" size={17} />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search events..."
                disabled={loadState.status !== "ready"}
              />
            </label>
            <select
              className="em-select-filter"
              aria-label="Filter category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              disabled={loadState.status !== "ready"}
            >
              <option value="All Events">All Events</option>
              <option value="Event">Event</option>
              <option value="Private Class">Private Class</option>
              <option value="Harian">Harian</option>
              <option value="Bulanan">Bulanan</option>
            </select>
          </div>
        </div>

        {loadState.status !== "ready" && (
          <div
            className="em-state-box"
            role={loadState.status === "error" ? "alert" : "status"}
          >
            {loadState.status === "loading" && <p>Memuat daftar acara…</p>}
            {loadState.status === "unavailable" && (
              <>
                <h3>Layanan acara belum terhubung</h3>
                <p>Data dan pengelolaan tersedia setelah koneksi backend aktif.</p>
              </>
            )}
            {loadState.status === "forbidden" && (
              <>
                <h3>Akses data acara ditolak</h3>
                <p>Periksa kembali sesi login akun admin Anda.</p>
              </>
            )}
            {loadState.status === "error" && (
              <>
                <h3>Data acara gagal dimuat</h3>
                <p>{loadState.message || "Pilih Coba lagi untuk memuat ulang."}</p>
              </>
            )}
            {["error", "unavailable"].includes(loadState.status) && (
              <button
                type="button"
                className="text-button"
                onClick={() => void fetchList()}
              >
                Coba lagi
              </button>
            )}
          </div>
        )}

        {loadState.status === "ready" && visible.length === 0 && (
          <div className="em-state-box" role="status">
            <h3>{events.length === 0 ? "Belum ada event" : "Tidak ada event yang cocok"}</h3>
            <p>
              {events.length === 0
                ? "Klik Create Event untuk menambahkan workshop pertama."
                : "Ubah kata kunci pencarian atau filter kategori."}
            </p>
            {(query || category !== "All Events") && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setCategory("All Events");
                  setPage(1);
                }}
              >
                Reset filter
              </button>
            )}
          </div>
        )}

        {loadState.status === "ready" && visible.length > 0 && (
          <div className="em-table-wrap" tabIndex={0} role="region" aria-label="Event List">
            <table className="em-table">
              <thead>
                <tr>
                  <th>Event Title</th>
                  <th>Event Type</th>
                  <th>Date &amp; Schedule</th>
                  <th>Quota</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedEvents.map((event, index) => {
                  const isPrivate = event.isFlexibleSchedule || event.category === "Private Class";
                  const thumbSrc = resolveEventImageUrl(event.imageUrl);
                  const ratio =
                    event.quota !== null && event.quota > 0
                      ? Math.min(100, (event.filled / event.quota) * 100)
                      : 0;
                  const thumbColor = THUMB_COLORS[index % THUMB_COLORS.length];
                  const tierCount = event.priceTiers?.length ?? 0;
                  const badgeClass = isPrivate
                    ? "bulanan"
                    : event.category === "Harian"
                      ? "harian"
                      : event.category === "Bulanan"
                        ? "bulanan"
                        : "harian";

                  return (
                    <tr key={event.id}>
                      <td>
                        <div className="em-title-cell">
                          {thumbSrc ? (
                            <img src={thumbSrc} alt={event.title} className="em-thumb-img" />
                          ) : (
                            <span className="em-thumb" style={{ background: thumbColor }}>
                              <i />
                              <i />
                              <i />
                            </span>
                          )}
                          <strong>{event.title}</strong>
                        </div>
                      </td>
                      <td>
                        <span className={`em-type-badge ${badgeClass}`}>{event.category}</span>
                      </td>
                      <td>
                        <div className="em-date-cell">
                          {isPrivate ? (
                            <>
                              <strong style={{ color: "#7f6356" }}>By Customer</strong>
                              <small>Flexible schedule</small>
                            </>
                          ) : (
                            <>
                              <strong>{formatDisplayDate(event.date)}</strong>
                              <small>{event.schedule} WIB</small>
                            </>
                          )}
                        </div>
                      </td>
                      <td>
                        {event.quota === null ? (
                          <div className="em-date-cell">
                            <strong style={{ color: "#7f6356" }}>Flexible</strong>
                            <small>{event.filled} booked</small>
                          </div>
                        ) : (
                          <div className="em-quota">
                            <div>
                              <span>
                                {event.filled}/{event.quota}
                              </span>
                              <small>{event.filled >= event.quota ? "Full" : "Filled"}</small>
                            </div>
                            <i>
                              <b style={{ width: `${ratio}%` }} />
                            </i>
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="em-date-cell">
                          <strong className="em-price-text">
                            {tierCount > 1
                              ? `Mulai Rp ${formatRupiahNumber(event.price)}`
                              : `Rp ${formatRupiahNumber(event.price)}`}
                          </strong>
                          {tierCount > 1 && <small>{tierCount} opsi harga</small>}
                        </div>
                      </td>
                      <td>
                        <div className="em-action-buttons">
                          <button
                            type="button"
                            title="Lihat daftar peserta acara ini"
                            aria-label={`Lihat peserta untuk ${event.title}`}
                            onClick={() => openParticipantsForEvent(event)}
                          >
                            <Icon name="eye" size={14} />
                            <span>Lihat Peserta</span>
                          </button>
                          {isApi && (
                            <>
                              <button
                                type="button"
                                title="Edit detail acara"
                                aria-label={`Edit ${event.title}`}
                                onClick={() => {
                                  setModalError("");
                                  setEditing(event);
                                }}
                              >
                                <Icon name="edit" size={14} />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                className="danger"
                                title="Hapus acara"
                                aria-label={`Hapus ${event.title}`}
                                onClick={() => {
                                  setModalError("");
                                  setDeleting(event);
                                }}
                              >
                                <Icon name="trash" size={14} />
                                <span>Hapus</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {loadState.status === "ready" && (
          <div className="em-table-footer">
            <p>
              Showing <strong>{pagedEvents.length}</strong> of <strong>{visible.length}</strong>{" "}
              events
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

      {editing !== undefined && (
        <EventModal
          event={editing}
          flowerTypes={flowerTypes}
          busy={saving}
          error={modalError}
          onClose={() => !saving && setEditing(undefined)}
          onSave={handleSaveEvent}
        />
      )}

      {flowerModalOpen && (
        <FlowerTypesModal
          flowerTypes={flowerTypes}
          onClose={() => setFlowerModalOpen(false)}
          onSave={handleSaveFlowerTypes}
        />
      )}

      {deleting && (
        <div
          className="em-modal-backdrop"
          onMouseDown={() => !saving && setDeleting(null)}
        >
          <div
            className="em-modal em-modal-confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="em-delete-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="em-modal-head">
              <div>
                <span className="em-eyebrow">DELETE EVENT</span>
                <h2 id="em-delete-title">Delete "{deleting.title}"?</h2>
                <p>
                  {deleting.filled > 0
                    ? `This event has ${deleting.filled} registered ticket(s). Deleting it will also remove its participant registrations.`
                    : "This action cannot be undone."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                disabled={saving}
                onClick={() => setDeleting(null)}
              >
                <Icon name="x" />
              </button>
            </div>
            {modalError && (
              <div className="px-6 pt-4">
                <p role="alert" className="em-modal-error">
                  {modalError}
                </p>
              </div>
            )}
            <div className="em-modal-actions px-6">
              <button
                type="button"
                className="em-secondary-button"
                disabled={saving}
                onClick={() => setDeleting(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="em-primary-button"
                disabled={saving}
                onClick={() => void handleDeleteEvent()}
              >
                {saving ? "Deleting..." : "Delete Event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
