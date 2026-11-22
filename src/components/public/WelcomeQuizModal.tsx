import type { FormEvent } from "react";
import { Arrow } from "./Icons";
import {
  rupiah,
  type Product,
  type Recipient,
  type RecommendationOccasion,
} from "../../data/kaleroseData";

interface WelcomeQuizModalProps {
  recommendationOpen: boolean;
  closeRecommendation: () => void;
  submitRecommendation: (event: FormEvent<HTMLFormElement>) => void;
  recipient: Recipient | "";
  setRecipient: (value: Recipient) => void;
  recommendationOccasion: RecommendationOccasion | "";
  setRecommendationOccasion: (value: RecommendationOccasion) => void;
  showRecommendations: boolean;
  setShowRecommendations: (value: boolean) => void;
  recommendedProducts: Product[];
}

export function WelcomeQuizModal({
  recommendationOpen,
  closeRecommendation,
  submitRecommendation,
  recipient,
  setRecipient,
  recommendationOccasion,
  setRecommendationOccasion,
  showRecommendations,
  setShowRecommendations,
  recommendedProducts,
}: WelcomeQuizModalProps) {
  if (!recommendationOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#160B0E]/70 backdrop-blur-sm md:items-center md:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeRecommendation();
      }}
      role="presentation"
    >
      <div
        aria-labelledby="recommendation-title"
        aria-modal="true"
        className="relative max-h-[94vh] w-full max-w-5xl overflow-y-auto bg-[#F9F5F0] text-black shadow-2xl"
        role="dialog"
      >
        <div className="grid md:grid-cols-[0.78fr_1.22fr]">
          <div className="relative hidden min-h-[650px] overflow-hidden bg-[#1A3C34] md:block">
            <img
              className="absolute inset-0 h-full w-full object-cover opacity-80"
              src="https://images.unsplash.com/photo-1531058240690-006c446962d8?auto=format&fit=crop&w=1000&q=88"
              alt=""
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A3C34]/90 via-transparent to-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-10 text-white">
              <p className="font-script text-5xl leading-none">
                Chosen with feeling
              </p>
              <p className="mt-4 max-w-xs text-xs leading-6 text-white/70">
                Setiap bunga membawa suasana. Mari temukan rangkaian yang paling dekat dengan
                cerita Anda.
              </p>
            </div>
          </div>

          <div className="relative min-h-[590px] p-6 pt-20 sm:p-10 sm:pt-20 md:min-h-[650px] md:p-12 md:pt-16">
            <button
              aria-label="Tutup rekomendasi bunga"
              className="absolute right-5 top-5 flex size-10 items-center justify-center border border-black/20 text-2xl font-light leading-none transition-colors hover:bg-black hover:text-white md:right-7 md:top-7"
              onClick={closeRecommendation}
              type="button"
            >
              &times;
            </button>

            {showRecommendations ? (
              <div>
                <p className="eyebrow text-[#6B1D2F]">
                  Your Kalerose edit
                </p>
                <h2
                  className="mt-5 max-w-xl font-serif text-4xl leading-[1.05] tracking-[-0.04em] md:text-5xl"
                  id="recommendation-title"
                >
                  Tiga pilihan yang terasa tepat.
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-7 text-black/55">
                  Dirangkai untuk {recipient.toLowerCase()} dan momen{" "}
                  {recommendationOccasion === "Just Because"
                    ? "penuh perhatian, tanpa perlu alasan khusus"
                    : recommendationOccasion.toLowerCase()}
                  .
                </p>

                <div className="mt-8 grid grid-cols-3 gap-3">
                  {recommendedProducts.map((product) => (
                    <a
                      className="group block"
                      href={`https://wa.me/6285174140768?text=${encodeURIComponent(
                        `Halo Kalerose, saya mendapat rekomendasi ${product.name} dari Flower Edit.`
                      )}`}
                      key={product.name}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[#EFE7DF]">
                        <img
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                          src={product.image}
                          alt={product.alt}
                        />
                      </div>
                      <h3 className="mt-3 font-serif text-sm leading-tight sm:text-base">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-[9px] tracking-wide text-black/50">
                        {rupiah.format(product.price)}
                      </p>
                    </a>
                  ))}
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-5 border-t border-black/15 pt-7">
                  <a
                    className="button-primary"
                    href="#catalog"
                    onClick={closeRecommendation}
                  >
                    Lihat Katalog <Arrow />
                  </a>
                  <button
                    className="text-[9px] uppercase tracking-[0.16em] underline underline-offset-4"
                    onClick={() => setShowRecommendations(false)}
                    type="button"
                  >
                    Ubah jawaban
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitRecommendation}>
                <p className="eyebrow text-[#6B1D2F]">
                  A little flower ritual &middot; 2 questions
                </p>
                <h2
                  className="mt-5 max-w-xl font-serif text-4xl leading-[1.05] tracking-[-0.04em] md:text-5xl"
                  id="recommendation-title"
                >
                  Biar bunga yang menemukan ceritanya.
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-7 text-black/55">
                  Jawab dua pertanyaan singkat, dan kami akan memilihkan rangkaian yang terasa
                  paling personal untuk momen Anda.
                </p>

                <fieldset className="mt-9">
                  <legend className="font-serif text-lg">
                    01. Bunga ini akan diberikan untuk siapa?
                  </legend>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {(["Perempuan", "Laki-laki"] as Recipient[]).map(
                      (option) => (
                        <button
                          className={`min-h-14 border px-4 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                            recipient === option
                              ? "border-[#6B1D2F] bg-[#6B1D2F] text-white"
                              : "border-black/20 hover:border-black"
                          }`}
                          key={option}
                          onClick={() => setRecipient(option)}
                          type="button"
                        >
                          {option}
                        </button>
                      )
                    )}
                  </div>
                </fieldset>

                <fieldset className="mt-8">
                  <legend className="font-serif text-lg">
                    02. Momen apa yang ingin dibuat lebih berarti?
                  </legend>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {(
                      [
                        ["Birthday", "Ulang Tahun"],
                        ["Romance", "Ungkapan Cinta"],
                        ["Celebration", "Perayaan"],
                        ["Just Because", "Tanpa Alasan Khusus"],
                      ] as [RecommendationOccasion, string][]
                    ).map(([value, label]) => (
                      <button
                        className={`min-h-14 border px-3 text-[9px] uppercase tracking-[0.12em] transition-colors sm:text-[10px] ${
                          recommendationOccasion === value
                            ? "border-[#1A3C34] bg-[#1A3C34] text-white"
                            : "border-black/20 hover:border-black"
                        }`}
                        key={value}
                        onClick={() => setRecommendationOccasion(value)}
                        type="button"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-9 flex flex-col items-start gap-5 border-t border-black/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    className="text-[9px] uppercase tracking-[0.16em] text-black/45 underline underline-offset-4 hover:text-black"
                    onClick={closeRecommendation}
                    type="button"
                  >
                    Lewati untuk sekarang
                  </button>
                  <button
                    className="button-primary disabled:cursor-not-allowed disabled:opacity-35"
                    disabled={!recipient || !recommendationOccasion}
                    type="submit"
                  >
                    Temukan Pilihan Saya <Arrow />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}