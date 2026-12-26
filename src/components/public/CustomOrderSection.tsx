import { useMemo, useState } from "react";
import { Arrow } from "./Icons";
import {
  buildDeliveryOrderMessage,
  buildDeliveryOrderUrl,
} from "../../utils/whatsappHelper";

const OCCASION_OPTIONS = [
  "Hari Ibu",
  "Ulang Tahun",
  "Anniversary",
  "Wisuda",
  "Ucapan Terima Kasih",
  "Lainnya",
] as const;

const COLOR_MOODS = [
  { label: "Burgundy & Rose", swatch: "#6B1D2F" },
  { label: "Pastel Lembut", swatch: "#E8B4BC" },
  { label: "Putih & Sage", swatch: "#1A3C34" },
  { label: "Cerah Ceria", swatch: "#D99B26" },
] as const;

const BUDGET_OPTIONS = [
  "Di bawah Rp 350rb",
  "Rp 350rb – Rp 600rb",
  "Rp 600rb – Rp 1jt",
  "Di atas Rp 1jt",
] as const;

const GREETING_TEMPLATES: Record<string, string> = {
  "Hari Ibu": "Selamat Hari Ibu. Terima kasih atas kasih sayang, doa, dan pelukan hangat yang tak pernah putus.",
  "Ulang Tahun": "Selamat ulang tahun! Semoga hari-harimu selalu dipenuhi kebahagiaan, kesehatan, dan hal-hal baik.",
  Anniversary: "Selamat hari jadi. Terima kasih sudah menjadi bagian terindah dalam setiap langkah bersama.",
  Wisuda: "Selamat atas kelulusannya! Semoga ilmu dan langkah barumu membawa banyak keberhasilan.",
  "Ucapan Terima Kasih": "Terima kasih banyak atas kebaikan dan perhatianmu. Semoga hari-harimu selalu seindah bunga ini.",
  Lainnya: "Semoga rangkaian bunga ini membawa senyum dan kehangatan di harimu.",
};

export function CustomOrderSection() {
  const [occasion, setOccasion] = useState<string>("Hari Ibu");
  const [colorMood, setColorMood] = useState<string>(COLOR_MOODS[0].label);
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[1]);
  const [greetingTo, setGreetingTo] = useState("");
  const [greetingMessage, setGreetingMessage] = useState("");
  const [greetingFrom, setGreetingFrom] = useState("");
  const [copiedNotice, setCopiedNotice] = useState(false);

  const customSummary = `${occasion} · Nuansa ${colorMood} · Budget ${budget}`;

  const orderOptions = useMemo(
    () => ({
      isCustomOrder: true,
      customSummary,
      greetingTo,
      note: greetingMessage,
      greetingFrom,
    }),
    [customSummary, greetingTo, greetingMessage, greetingFrom]
  );

  const waUrl = useMemo(() => buildDeliveryOrderUrl(orderOptions), [orderOptions]);

  const handleUseTemplate = () => {
    setGreetingMessage(GREETING_TEMPLATES[occasion] ?? GREETING_TEMPLATES.Lainnya);
  };

  const handleCopyFormat = async () => {
    try {
      await navigator.clipboard.writeText(buildDeliveryOrderMessage(orderOptions));
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      setCopiedNotice(false);
    }
  };

  return (
    <section id="custom" className="page-grid scroll-mt-20 py-24 md:py-36">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="eyebrow mb-5">02 &middot; Bespoke service</p>
          <h2 className="font-serif text-5xl leading-[0.98] tracking-[-0.04em] md:text-6xl">
            Your story,
            <br />
            in flowers.
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-black/65">
            Rancang sendiri nuansa buket dan kartu ucapan Anda di sini. Pilihan akan langsung
            terisi ke format order WhatsApp Kalerose.
          </p>

          {/* 3 Langkah singkat */}
          <div className="mt-8 space-y-4 border-t border-black/15 pt-6">
            {[
              ["1. Pilih Nuansa & Budget", "Sesuaikan momen, warna bunga, dan kisaran anggaran."],
              ["2. Tulis Kartu Ucapan", "Gunakan template otomatis atau tulis pesan personal Anda."],
              ["3. Kirim ke Admin", "Klik tombol konsultasi agar format order langsung siap di WhatsApp."],
            ].map(([title, desc]) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-[#6B1D2F]" />
                <div>
                  <h3 className="text-sm font-semibold text-black">{title}</h3>
                  <p className="text-xs leading-5 text-black/60">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Custom Bouquet & Card Builder */}
        <div className="lg:col-span-7">
          <div className="border border-black/15 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4">
              <div>
                <p className="eyebrow text-[#6B1D2F]">Interactive Custom Builder</p>
                <h3 className="font-serif mt-1 text-2xl">Buat Rangkaian & Kartu Ucapan</h3>
              </div>
              <span className="rounded-full bg-[#F3E6E9] px-3 py-1 text-[11px] font-medium text-[#6B1D2F]">
                Otomatis masuk WhatsApp
              </span>
            </div>

            <div className="space-y-5">
              {/* Momen */}
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-black/70">
                  1. Pilih Momen
                </label>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_OPTIONS.map((item) => {
                    const active = occasion === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setOccasion(item)}
                        className={`border px-3 py-2 text-xs transition ${
                          active
                            ? "border-[#6B1D2F] bg-[#6B1D2F] text-white"
                            : "border-black/15 bg-[#F9F5F0] text-black/75 hover:border-black/40"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nuansa Warna */}
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-black/70">
                  2. Pilih Nuansa Warna
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {COLOR_MOODS.map((mood) => {
                    const active = colorMood === mood.label;
                    return (
                      <button
                        key={mood.label}
                        type="button"
                        onClick={() => setColorMood(mood.label)}
                        className={`flex items-center gap-2 border px-3 py-2.5 text-left text-xs transition ${
                          active
                            ? "border-[#6B1D2F] bg-[#F3E6E9]/60 font-semibold text-[#6B1D2F]"
                            : "border-black/15 bg-white text-black/75 hover:border-black/40"
                        }`}
                      >
                        <span
                          className="size-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: mood.swatch }}
                        />
                        <span className="truncate">{mood.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-black/70">
                  3. Kisaran Budget
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {BUDGET_OPTIONS.map((opt) => {
                    const active = budget === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setBudget(opt)}
                        className={`border px-3 py-2 text-xs transition ${
                          active
                            ? "border-[#1A3C34] bg-[#1A3C34] text-white"
                            : "border-black/15 bg-white text-black/75 hover:border-black/40"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Kartu Ucapan & Live Preview */}
              <div className="grid gap-5 border-t border-black/10 pt-5 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-black/70">
                      4. Kartu Ucapan (Opsional)
                    </label>
                    <button
                      type="button"
                      onClick={handleUseTemplate}
                      className="text-[11px] font-semibold text-[#6B1D2F] underline hover:text-[#511323]"
                    >
                      Buat ucapan otomatis
                    </button>
                  </div>
                  <input
                    type="text"
                    value={greetingTo}
                    onChange={(e) => setGreetingTo(e.target.value)}
                    placeholder="To: (mis. Mami Lia)"
                    className="w-full border border-black/20 px-3 py-2 text-xs outline-none focus:border-[#6B1D2F]"
                  />
                  <textarea
                    rows={3}
                    value={greetingMessage}
                    onChange={(e) => setGreetingMessage(e.target.value)}
                    placeholder="Isi ucapan untuk penerima..."
                    className="w-full border border-black/20 px-3 py-2 text-xs outline-none focus:border-[#6B1D2F]"
                  />
                  <input
                    type="text"
                    value={greetingFrom}
                    onChange={(e) => setGreetingFrom(e.target.value)}
                    placeholder="From: (mis. Acha)"
                    className="w-full border border-black/20 px-3 py-2 text-xs outline-none focus:border-[#6B1D2F]"
                  />
                </div>

                {/* Live Preview Kartu */}
                <div className="flex flex-col justify-between border border-dashed border-[#6B1D2F]/35 bg-[#F9F5F0] p-4">
                  <div>
                    <p className="eyebrow text-[9px] text-[#6B1D2F]">Preview Kartu Ucapan</p>
                    <p className="mt-2 text-xs text-black/60">
                      To:{" "}
                      <span className="font-medium text-black">
                        {greetingTo.trim() || "Penerima spesial"}
                      </span>
                    </p>
                    <p className="font-serif mt-2 text-sm italic leading-6 text-black/85">
                      “{greetingMessage.trim() || "Tulis ucapan Anda atau klik 'Buat ucapan otomatis'."}”
                    </p>
                  </div>
                  <p className="mt-4 border-t border-black/10 pt-2 text-right text-xs text-black/65">
                    From:{" "}
                    <span className="font-medium text-black">
                      {greetingFrom.trim() || "Pengirim"}
                    </span>
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  className="button-primary inline-flex"
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Kirim Custom Order ke WhatsApp <Arrow />
                </a>
                <button
                  type="button"
                  onClick={handleCopyFormat}
                  className="button-outline inline-flex"
                >
                  {copiedNotice ? "Format Tersalin ✓" : "Salin Format Order"}
                </button>
              </div>
              {copiedNotice && (
                <p className="text-xs font-medium text-[#1A3C34]" role="status">
                  Format order beserta detail buket & kartu ucapan berhasil disalin ke clipboard.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
