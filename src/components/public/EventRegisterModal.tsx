import type { FormEvent } from "react";
import { Arrow } from "./Icons";
import { workshops } from "../../data/kaleroseData";

interface EventRegisterModalProps {
  eventModalOpen: boolean;
  setEventModalOpen: (open: boolean) => void;
  registrationSubmitted: boolean;
  isRegistering?: boolean;
  registrationError?: string | null;
  submitEventRegistration: (event: FormEvent<HTMLFormElement>) => void;
  selectedEvent: string;
  setSelectedEvent: (eventTitle: string) => void;
}

export function EventRegisterModal({
  eventModalOpen,
  setEventModalOpen,
  registrationSubmitted,
  isRegistering = false,
  registrationError = null,
  submitEventRegistration,
  selectedEvent,
  setSelectedEvent,
}: EventRegisterModalProps) {
  if (!eventModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm md:items-center md:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) setEventModalOpen(false);
      }}
      role="presentation"
    >
      <div
        aria-labelledby="event-registration-title"
        aria-modal="true"
        className="relative max-h-[94vh] w-full max-w-6xl overflow-y-auto bg-[#F9F5F0] text-black shadow-2xl"
        role="dialog"
      >
        <div className="h-2 bg-[#6B1D2F]" />
        <button
          aria-label="Close registration form"
          className="absolute right-5 top-6 z-10 flex size-10 items-center justify-center border border-black/20 bg-[#F9F5F0] text-2xl font-light leading-none transition-colors hover:bg-black hover:text-white md:right-7 md:top-8"
          onClick={() => setEventModalOpen(false)}
          type="button"
        >
          &times;
        </button>

        {registrationSubmitted ? (
          <div className="flex min-h-[520px] flex-col items-center justify-center px-7 py-20 text-center">
            <p className="font-script text-6xl leading-none text-[#6B1D2F] md:text-8xl">
              Thank you
            </p>
            <h3
              className="mt-5 max-w-xl font-serif text-3xl leading-tight md:text-5xl"
              id="event-registration-title"
            >
              Your registration has been noted.
            </h3>
            <p className="mt-6 max-w-md text-sm leading-7 text-black/55">
              Terima kasih sudah mendaftar untuk {selectedEvent}. Tim Kalerose akan menghubungi
              Anda untuk langkah selanjutnya.
            </p>
            <button
              className="button-outline mt-9"
              onClick={() => setEventModalOpen(false)}
              type="button"
            >
              Kembali ke Events
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-12">
            <div className="border-b border-black/15 p-7 pt-20 md:col-span-4 md:border-b-0 md:border-r md:p-10 md:pt-16 lg:p-14">
              <p className="eyebrow mb-8 text-[#6B1D2F]">Workshop registration</p>
              <span className="font-script text-5xl leading-none text-[#6B1D2F] md:text-6xl">
                Join the table
              </span>
              <h3
                className="mt-3 font-serif text-3xl leading-tight tracking-[-0.03em] md:text-4xl"
                id="event-registration-title"
              >
                Reserve your seat.
              </h3>
              <p className="mt-6 max-w-sm text-sm leading-7 text-black/55">
                Isi detail berikut untuk mendaftar workshop pilihan Anda.
              </p>

              <div className="mt-10 space-y-4 border-t border-black/15 pt-7 text-[10px] uppercase tracking-[0.14em]">
                <p className="flex justify-between gap-5">
                  <span className="text-black/45">Duration</span>
                  <span>2.5 Hours</span>
                </p>
                <p className="flex justify-between gap-5">
                  <span className="text-black/45">Location</span>
                  <span>Surabaya</span>
                </p>
                <p className="flex justify-between gap-5">
                  <span className="text-black/45">Includes</span>
                  <span>Flowers &amp; tools</span>
                </p>
              </div>
            </div>

            <form
              className="grid gap-x-5 gap-y-7 p-7 sm:grid-cols-2 md:col-span-8 md:p-10 md:pt-16 lg:p-14"
              onSubmit={submitEventRegistration}
            >
              <label className="block">
                <span className="event-form-label">Nama lengkap *</span>
                <input
                  className="event-form-input"
                  name="name"
                  placeholder="Nama Anda"
                  required
                  type="text"
                />
              </label>

              <label className="block">
                <span className="event-form-label">Nomor telepon *</span>
                <input
                  className="event-form-input"
                  inputMode="tel"
                  name="phone"
                  placeholder="08xx xxxx xxxx"
                  required
                  type="tel"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="event-form-label">Email *</span>
                <input
                  className="event-form-input"
                  name="email"
                  placeholder="nama@email.com"
                  required
                  type="email"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="event-form-label">Pilih workshop *</span>
                <select
                  className="event-form-input appearance-none bg-transparent"
                  name="event"
                  onChange={(event) => setSelectedEvent(event.target.value)}
                  value={selectedEvent}
                >
                  {workshops.map((workshop) => (
                    <option key={workshop.title}>{workshop.title}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="event-form-label">Jumlah peserta *</span>
                <select
                  className="event-form-input appearance-none bg-transparent"
                  defaultValue="1 peserta"
                  name="attendees"
                >
                  <option>1 peserta</option>
                  <option>2 peserta</option>
                  <option>3 peserta</option>
                  <option>4 peserta</option>
                </select>
              </label>

              <div className="border-b border-black/20 pb-3">
                <span className="event-form-label">Status</span>
                <p className="pt-3 text-xs leading-5 text-black/50">
                  Menunggu konfirmasi ketersediaan
                </p>
              </div>

              <label className="block sm:col-span-2">
                <span className="event-form-label">Catatan untuk kami</span>
                <textarea
                  className="event-form-input min-h-24 resize-y py-3"
                  name="notes"
                  placeholder="Alergi, permintaan khusus, atau hal lain yang perlu kami ketahui"
                />
              </label>

              <label className="flex items-start gap-3 sm:col-span-2">
                <input
                  className="mt-0.5 size-4 shrink-0 accent-[#6B1D2F]"
                  name="agreement"
                  required
                  type="checkbox"
                />
                <span className="text-[11px] leading-5 text-black/55">
                  Saya menyetujui data ini digunakan untuk keperluan registrasi workshop.
                </span>
              </label>

              {registrationError && (
                <p
                  className="border border-[#6B1D2F]/30 bg-[#6B1D2F]/10 px-4 py-3 text-xs text-[#6B1D2F] sm:col-span-2"
                  role="alert"
                >
                  Registrasi gagal disimpan: {registrationError}
                </p>
              )}

              <div className="flex flex-col gap-4 border-t border-black/15 pt-7 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] leading-5 text-black/45">
                  * Wajib diisi &middot; Data hanya digunakan untuk registrasi
                </p>
                <button
                  className="button-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isRegistering}
                  type="submit"
                >
                  {isRegistering ? "Mengirim..." : "Kirim Registrasi"} <Arrow />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}