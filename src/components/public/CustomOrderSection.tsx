import { Arrow } from "./Icons";
import { buildDeliveryOrderUrl } from "../../utils/whatsappHelper";

export function CustomOrderSection() {
  return (
    <section id="custom" className="page-grid scroll-mt-20 py-24 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="eyebrow mb-5">02 &middot; Bespoke service</p>
          <h2 className="font-serif text-5xl leading-[0.98] tracking-[-0.04em] md:text-7xl">
            Your story,
            <br />
            in flowers.
          </h2>
          <p className="mt-8 max-w-sm text-sm leading-7 text-black/60">
            Punya palet warna, bunga favorit, atau cerita khusus? Kami akan menerjemahkannya
            menjadi rangkaian yang personal.
          </p>
          <a
            className="button-primary mt-9 inline-flex"
            href={buildDeliveryOrderUrl({ isCustomOrder: true })}
            target="_blank"
            rel="noreferrer"
          >
            Mulai Konsultasi <Arrow />
          </a>
        </div>

        <div className="md:col-span-7 md:col-start-6">
          {[
            ["Kirim Referensi", "Ceritakan momen, warna, dan suasana yang Anda bayangkan."],
            ["Konsultasi Admin", "Tim kami membantu memilih bunga, ukuran, dan detail terbaik."],
            ["Penentuan Harga", "Terima estimasi transparan sebelum rangkaian mulai dibuat."],
          ].map(([title, description], index) => (
            <div
              className="grid grid-cols-[64px_1fr] gap-5 border-t border-black py-8 last:border-b md:grid-cols-[100px_1fr] md:py-11"
              key={title}
            >
              <span className="font-script text-6xl leading-none text-[#6B1D2F] md:text-8xl">
                {index + 1}
              </span>
              <div className="md:flex md:items-start md:justify-between">
                <h3 className="font-serif text-2xl md:text-3xl">{title}</h3>
                <p className="mt-3 max-w-xs text-xs leading-6 text-black/55 md:mt-1">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}