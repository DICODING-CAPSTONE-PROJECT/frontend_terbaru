import { useState } from "react";
import { Arrow } from "./Icons";

interface FaqItem {
  number: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    number: "01",
    question: "Apakah Kalerose menerima same-day order?",
    answer:
      "Ya, same-day order tersedia untuk area Surabaya dan sekitarnya, mengikuti stok bunga serta slot pengiriman pada hari tersebut. Kami menyarankan pemesanan sedini mungkin melalui WhatsApp.",
  },
  {
    number: "02",
    question: "Bisakah saya memesan bouquet dengan desain khusus?",
    answer:
      "Tentu saja. Anda dapat memesan rangkaian khusus melalui bagian Custom Order dengan menginformasikan momen, palet warna, referensi gaya, serta kisaran budget yang diinginkan.",
  },
  {
    number: "03",
    question: "Berapa lama waktu yang dibutuhkan untuk custom order?",
    answer:
      "Untuk custom order, kami menyarankan pemesanan minimal H-2 sebelum jadwal pengiriman agar tim florist dapat menyiapkan jenis bunga dan palet warna terbaik sesuai permintaan Anda.",
  },
  {
    number: "04",
    question: "Apakah bunga dan warna akan sama persis dengan foto?",
    answer:
      "Setiap rangkaian dibuat segar secara handmade menggunakan bunga musiman. Nuansa warna, bentuk, dan karakter keseluruhan akan selalu dijaga semirip mungkin, dengan penyesuaian alami mengikuti ketersediaan bunga segar terbaik hari itu.",
  },
  {
    number: "05",
    question: "Area mana saja yang dapat menerima pengiriman?",
    answer:
      "Saat ini kami melayani pengiriman langsung untuk seluruh wilayah Surabaya dan sekitarnya menggunakan kurir khusus agar rangkaian tetap aman dan segar hingga tiba di tujuan.",
  },
  {
    number: "06",
    question: "Bagaimana cara mengikuti flower workshop?",
    answer:
      "Pilih jadwal kelas yang tersedia pada bagian Botanical Workshops di website ini, lalu klik kartu kelas untuk mengisi formulir pendaftaran sebelum kuota kursi terpenuhi.",
  },
];

interface FaqSectionProps {
  onAskKalerose?: () => void;
}

export function FaqSection({ onAskKalerose }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="scroll-mt-20 border-t border-black/15 bg-[#F9F5F0] py-24 text-black md:py-36"
    >
      <div className="page-grid">
        <div className="grid gap-12 md:grid-cols-12 md:items-start">
          {/* Kolom Kiri: Judul & Tombol Tanya Kalerose */}
          <div className="md:col-span-4 md:sticky md:top-28">
            <p className="eyebrow mb-5 text-[#6B1D2F]">05 &middot; Good to know</p>
            <h2 className="font-serif text-5xl leading-[0.98] tracking-[-0.04em] md:text-6xl">
              A few things,
              <br />
              before we
              <br />
              bloom.
            </h2>
            <p className="mt-6 max-w-xs text-xs leading-6 text-black/55">
              Jawaban singkat untuk hal-hal yang paling sering ditanyakan sebelum memesan bunga
              atau bergabung dalam workshop Kalerose.
            </p>

            {onAskKalerose ? (
              <button
                className="mt-8 inline-flex items-center gap-4 border border-[#6B1D2F]/40 px-6 py-4 text-[9px] uppercase tracking-[0.18em] text-[#6B1D2F] transition-colors hover:bg-[#6B1D2F] hover:text-white"
                onClick={onAskKalerose}
                type="button"
              >
                Tanya Kalerose <Arrow diagonal />
              </button>
            ) : (
              <a
                className="mt-8 inline-flex items-center gap-4 border border-[#6B1D2F]/40 px-6 py-4 text-[9px] uppercase tracking-[0.18em] text-[#6B1D2F] transition-colors hover:bg-[#6B1D2F] hover:text-white"
                href={`https://wa.me/6285174140768?text=${encodeURIComponent(
                  "Halo Kalerose, saya ingin bertanya seputar rangkaian bunga."
                )}`}
                rel="noreferrer"
                target="_blank"
              >
                Tanya Kalerose <Arrow diagonal />
              </a>
            )}
          </div>

          {/* Kolom Kanan: Daftar Pertanyaan Accordion */}
          <div className="border-t border-black/15 md:col-span-7 md:col-start-6">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index;

              return (
                <div className="border-b border-black/15" key={item.number}>
                  <button
                    aria-expanded={isOpen}
                    className="group flex w-full items-start justify-between gap-6 py-7 text-left transition-colors md:py-8"
                    onClick={() => toggleItem(index)}
                    type="button"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span className="shrink-0 font-serif text-[10px] tracking-widest text-[#6B1D2F]">
                        {item.number}
                      </span>
                      <span className="font-serif text-xl leading-snug tracking-[-0.02em] transition-colors group-hover:text-[#6B1D2F] sm:text-2xl">
                        {item.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-1 shrink-0 font-serif text-2xl font-light leading-none text-[#6B1D2F]"
                    >
                      {isOpen ? "\u2212" : "+"}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pb-8 pl-8 pr-6 sm:pl-11">
                      <p className="max-w-xl text-xs leading-6 text-black/55 sm:text-sm sm:leading-7">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}