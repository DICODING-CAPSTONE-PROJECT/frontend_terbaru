import { useEffect, useState } from "react";
import { Arrow } from "./Icons";
import {
  workshops as defaultWorkshops,
  eventMoments,
  type WorkshopItem,
} from "../../data/kaleroseData";

interface EventWorkshopSectionProps {
  openEventRegistration: (eventTitle: string) => void;
  activeMoment: number;
  setActiveMoment: React.Dispatch<React.SetStateAction<number>>;
  workshops?: WorkshopItem[];
}

function parseWorkshopDate(
  dateLabel: string,
  rawDate?: string | null,
  startTime?: string | null,
): number {
  if (rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    const timePart = startTime && /^\d{2}:\d{2}/.test(startTime) ? startTime.slice(0, 5) : "10:00";
    const isoParsed = Date.parse(`${rawDate}T${timePart}:00+07:00`);
    if (!Number.isNaN(isoParsed)) return isoParsed;
  }
  const parsed = Date.parse(`${dateLabel} 10:00:00 GMT+0700`);
  if (!Number.isNaN(parsed)) return parsed;
  const fallback = Date.parse(dateLabel);
  return Number.isNaN(fallback) ? Date.now() : fallback;
}

function EventCountdownBadge({
  dateLabel,
  rawDate,
  startTime,
}: {
  dateLabel: string;
  rawDate?: string | null;
  startTime?: string | null;
}) {
  const calculateTimeLeft = () => {
    const targetTime = parseWorkshopDate(dateLabel, rawDate, startTime);
    const difference = targetTime - Date.now();

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, isStarted: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      isStarted: false,
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 30000);

    return () => window.clearInterval(timer);
  }, [dateLabel, rawDate, startTime]);

  if (timeLeft.isStarted) {
    return (
      <div className="absolute bottom-3 right-3 border border-white/15 bg-[#1A3C34]/95 px-3.5 py-2.5 text-white shadow-lg backdrop-blur-sm">
        <p className="text-[8px] uppercase tracking-[0.18em] text-white/80">
          Workshop Started
        </p>
      </div>
    );
  }

  return (
    <div className="absolute bottom-3 right-3 border border-white/15 bg-[#1A3C34]/95 px-3.5 py-3 text-white shadow-lg backdrop-blur-sm">
      <p className="text-[7px] uppercase tracking-[0.2em] text-white/70">
        Starts in
      </p>
      <div className="mt-2 flex items-center gap-1.5 sm:gap-2">
        {[
          { value: String(timeLeft.days), label: "Hari" },
          { value: String(timeLeft.hours).padStart(2, "0"), label: "Jam" },
          { value: String(timeLeft.minutes).padStart(2, "0"), label: "Menit" },
        ].map((item) => (
          <div
            className="min-w-[42px] border border-white/15 bg-white/10 px-2 py-1.5 text-center sm:min-w-[46px]"
            key={item.label}
          >
            <p className="font-serif text-sm leading-none sm:text-base">
              {item.value}
            </p>
            <p className="mt-1 text-[6px] uppercase tracking-[0.16em] text-white/65">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatRupiahShort(amount: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount);
}

export function EventWorkshopSection({
  openEventRegistration,
  activeMoment,
  setActiveMoment,
  workshops = defaultWorkshops,
}: EventWorkshopSectionProps) {
  const showPreviousMoment = () => {
    setActiveMoment((current) => (current - 1 + eventMoments.length) % eventMoments.length);
  };

  const showNextMoment = () => {
    setActiveMoment((current) => (current + 1) % eventMoments.length);
  };

  const safeActiveMoment = activeMoment % eventMoments.length;

  return (
    <section id="events" className="scroll-mt-20 bg-[#1A3C34] py-24 text-white md:py-36">
      <div className="page-grid">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-5 text-white/60">03 · Gather &amp; grow</p>
            <h2 className="font-serif text-5xl leading-[0.95] tracking-[-0.045em] md:text-7xl">
              Botanical
              <br />
              workshops.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-white/60 md:col-span-4 md:col-start-9">
            A slow afternoon of flowers, conversation, and creating something beautiful with your
            own hands.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl items-stretch gap-6 md:mt-16 md:grid-cols-2">
          {workshops.map((event) => {
            const isPrivate =
              Boolean(event.isFlexibleSchedule) || event.category === "Private Class";
            const seatsLeft =
              event.quotaMax !== null && event.quotaMax !== undefined
                ? Math.max(event.quotaMax - (event.quotaFilled ?? 0), 0)
                : null;
            const hasMultipleTiers = (event.priceTiers?.length ?? 0) > 1;
            const priceLabel =
              event.price !== undefined
                ? hasMultipleTiers
                  ? `Mulai Rp ${formatRupiahShort(event.price)}`
                  : `Rp ${formatRupiahShort(event.price)}`
                : "";
            const flowerSummary = event.priceTiers?.length
              ? [...new Set(event.priceTiers.map((t) => t.flowerType))].join(" · ")
              : null;

            return (
              <button
                className="group flex h-full flex-col border border-white/25 p-3 text-left transition-colors hover:border-white/60 md:p-3.5"
                key={event.id ?? event.title}
                onClick={() => openEventRegistration(event.title)}
                type="button"
              >
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#132C26]">
                  <img
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    src={event.image}
                    alt={event.alt}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/kalerose-logo-white.png";
                    }}
                  />
                  {isPrivate ? (
                    <div className="absolute bottom-3 right-3 border border-white/15 bg-[#1A3C34]/95 px-3.5 py-2.5 text-white shadow-lg backdrop-blur-sm">
                      <p className="text-[7px] uppercase tracking-[0.2em] text-white/70">
                        Schedule
                      </p>
                      <p className="mt-1 font-serif text-sm leading-none">
                        By Customer
                      </p>
                    </div>
                  ) : (
                    <EventCountdownBadge
                      dateLabel={event.date}
                      rawDate={event.rawDate}
                      startTime={event.startTime}
                    />
                  )}
                </div>
                <div className="flex w-full flex-1 items-start justify-between gap-4 px-1 pb-1 pt-5 md:px-2">
                  <div>
                    <span className="inline-block bg-white px-2 py-1 text-[8px] uppercase tracking-[0.18em] text-[#1A3C34]">
                      {isPrivate
                        ? event.quotaMax === null || event.quotaMax === undefined
                          ? "Private Class · Flexible"
                          : `Private Class · Max ${event.quotaMax} pax`
                        : seatsLeft === 0
                          ? "Sold Out"
                          : seatsLeft !== null
                            ? `Limited seats · ${seatsLeft} left`
                            : "Limited seats"}
                    </span>
                    <h3 className="mt-3 font-serif text-xl leading-snug md:text-2xl">
                      {event.title}
                    </h3>
                    <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-white/55">
                      {isPrivate
                        ? `Flexible schedule (Everyday)${priceLabel ? ` · ${priceLabel}` : ""}`
                        : `${event.date}${event.startTime && event.endTime ? ` · ${event.startTime}–${event.endTime} WIB` : ""}${priceLabel ? ` · ${priceLabel}` : " · Surabaya"}`}
                    </p>
                    {flowerSummary && (
                      <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-white/40">
                        {flowerSummary}
                      </p>
                    )}
                  </div>
                  <span
                    className="mt-1 flex size-10 shrink-0 items-center justify-center border border-white/50 transition-colors group-hover:bg-white group-hover:text-[#1A3C34]"
                    aria-hidden="true"
                  >
                    <Arrow diagonal />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-24 border-t border-white/25 pt-12 md:mt-36 md:pt-16">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="eyebrow mb-5 text-white/55">Workshop journal</p>
              <h3 className="font-serif text-4xl leading-[1.05] tracking-[-0.04em] md:text-6xl">
                Moments from
                <br />
                our table.
              </h3>
            </div>
            <div className="flex items-end justify-between gap-6 md:col-span-4 md:col-start-9">
              <p className="max-w-xs text-xs leading-6 text-white/55">
                A glimpse of hands at work, shared stories, and arrangements made during our past
                workshops.
              </p>
              <span className="shrink-0 font-serif text-xl">
                {String(safeActiveMoment + 1).padStart(2, "0")}
                <span className="text-white/35">
                  {" "}
                  / {String(eventMoments.length).padStart(2, "0")}
                </span>
              </span>
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-5xl md:mt-14">
            <div className="relative aspect-[4/5] overflow-hidden bg-black/20 sm:aspect-[16/10] lg:aspect-[16/8]">
              {eventMoments.map((moment, index) => (
                <img
                  className={`absolute inset-0 h-full w-full object-cover transition duration-700 ease-out ${
                    safeActiveMoment === index
                      ? "scale-100 opacity-100"
                      : "pointer-events-none scale-[1.02] opacity-0"
                  }`}
                  src={moment.image}
                  alt={moment.alt}
                  key={moment.image}
                  loading="lazy"
                />
              ))}

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-5 pt-20 md:p-8 md:pt-32">
                <div>
                  <p className="font-serif text-2xl md:text-4xl">
                    {eventMoments[safeActiveMoment].title}
                  </p>
                  <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-white/65">
                    {eventMoments[safeActiveMoment].detail}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    aria-label="View previous workshop photo"
                    className="flex size-11 items-center justify-center border border-white/50 bg-black/10 transition-colors hover:bg-white hover:text-[#1A3C34]"
                    onClick={showPreviousMoment}
                    type="button"
                  >
                    <span className="rotate-180">
                      <Arrow />
                    </span>
                  </button>
                  <button
                    aria-label="View next workshop photo"
                    className="flex size-11 items-center justify-center border border-white/50 bg-black/10 transition-colors hover:bg-white hover:text-[#1A3C34]"
                    onClick={showNextMoment}
                    type="button"
                  >
                    <Arrow />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-5 gap-2 md:mt-4 md:gap-4">
              {eventMoments.map((moment, index) => (
                <button
                  aria-label={`View workshop photo ${index + 1}: ${moment.title}`}
                  className={`relative aspect-[4/3] overflow-hidden border transition ${
                    safeActiveMoment === index
                      ? "border-white opacity-100"
                      : "border-transparent opacity-45 hover:opacity-80"
                  }`}
                  key={moment.image}
                  onClick={() => setActiveMoment(index)}
                  type="button"
                >
                  <img
                    className="h-full w-full object-cover"
                    src={moment.image}
                    alt=""
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
