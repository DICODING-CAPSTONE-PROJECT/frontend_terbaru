﻿import type { FormEvent } from "react";
import { Arrow } from "./Icons";
import {
  formatProductPrice,
  type Product,
  type Recipient,
  type RecommendationOccasion,
  type ChatColor,
  type ChatBudget,
} from "../../data/kaleroseData";
import type { RecommendMatchType } from "../../services/productService";

interface WelcomeQuizModalProps {
  recommendationOpen: boolean;
  closeRecommendation: () => void;
  submitRecommendation: (event: FormEvent<HTMLFormElement>) => void;
  recipient: Recipient | "";
  setRecipient: (value: Recipient) => void;
  recommendationOccasion: RecommendationOccasion | "";
  setRecommendationOccasion: (value: RecommendationOccasion) => void;
  recommendationColor: ChatColor | "";
  setRecommendationColor: (value: ChatColor) => void;
  recommendationBudget: ChatBudget | "";
  setRecommendationBudget: (value: ChatBudget) => void;
  showRecommendations: boolean;
  setShowRecommendations: (value: boolean) => void;
  recommendedProducts: Product[];
  recommendMatchType?: RecommendMatchType;
  isRecommending?: boolean;
}

export function WelcomeQuizModal({
  recommendationOpen,
  closeRecommendation,
  submitRecommendation,
  recipient,
  setRecipient,
  recommendationOccasion,
  setRecommendationOccasion,
  recommendationColor,
  setRecommendationColor,
  recommendationBudget,
  setRecommendationBudget,
  showRecommendations,
  setShowRecommendations,
  recommendedProducts,
  recommendMatchType = "exact",
  isRecommending = false,
}: WelcomeQuizModalProps) {
  if (!recommendationOpen) return null;

  const isFormComplete = Boolean(
    recipient && recommendationOccasion && recommendationColor && recommendationBudget
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#160B0E]/75 backdrop-blur-sm md:items-center md:p-8"
      onClick={(event) => {
        if (showRecommendations && event.target === event.currentTarget) {
          closeRecommendation();
        }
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

          <div className="relative min-h-[590px] p-6 pt-12 sm:p-10 sm:pt-14 md:min-h-[650px] md:p-12 md:pt-14">
            {showRecommendations && (
              <button
                aria-label="Tutup rekomendasi bunga"
                className="absolute right-5 top-5 flex size-10 items-center justify-center border border-black/20 text-2xl font-light leading-none transition-colors hover:bg-black hover:text-white md:right-7 md:top-7"
                onClick={closeRecommendation}
                type="button"
              >
                &times;
              </button>
            )}

            {showRecommendations ? (
              <div>
                <p className="eyebrow text-[#6B1D2F]">Your Kalerose edit</p>
                <h2
                  className="mt-4 max-w-xl font-serif text-3xl leading-[1.08] tracking-[-0.04em] md:text-5xl"
                  id="recommendation-title"
                >
                  Tiga pilihan yang terasa tepat.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-black/55">
                  Dirangkai untuk {recipient.toLowerCase()}, momen{" "}
                  {recommendationOccasion === "Just Because"
                    ? "penuh perhatian tanpa alasan khusus"
                    : recommendationOccasion.toLowerCase()}
                  , dengan kisaran budget {recommendationBudget}.
                </p>

                {recommendMatchType === "nearest_price" && (
                  <p className="mt-4 border-l-2 border-[#6B1D2F] bg-[#EFE7DF] px-4 py-3 text-xs leading-5 text-black/65">
                    Belum ada rangkaian di bawah batas budget tersebut; berikut pilihan dengan
                    harga terdekat yang paling mendekati preferensi Anda.
                  </p>
                )}

                {recommendMatchType === "relaxed" && (
                  <p className="mt-4 border-l-2 border-[#1A3C34] bg-[#EFE7DF] px-4 py-3 text-xs leading-5 text-black/65">
                    Menampilkan rangkaian terbaik sesuai budget Anda dengan penyesuaian pada palet
                    warna atau momen.
                  </p>
                )}

                {isRecommending ? (
                  <div className="mt-8 border border-black/10 bg-white p-10 text-center text-xs tracking-wide text-black/55">
                    Sedang mencarikan rangkaian terbaik untuk Anda...
                  </div>
                ) : (
                  <div className="mt-7 grid grid-cols-3 gap-3">
                    {recommendedProducts.map((product) => (
                      <a
                        className="group block"
                        href={`https://wa.me/6285174140768?text=${encodeURIComponent(
                          `Halo Kalerose, saya mendapat rekomendasi ${product.name} (${formatProductPrice(
                            product
                          )}) dari Flower Edit.`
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
                        <p className="mt-1 text-[10px] tracking-wide text-black/55">
                          {formatProductPrice(product)}
                        </p>
                      </a>
                    ))}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-black/15 pt-6">
                  <a
                    className="button-primary"
                    href="#catalog"
                    onClick={closeRecommendation}
                  >
                    Lanjut ke Website <Arrow />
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
                  Personal Flower Edit &middot; Wajib Diisi
                </p>
                <h2
                  className="mt-4 max-w-xl font-serif text-3xl leading-[1.08] tracking-[-0.04em] md:text-4xl"
                  id="recommendation-title"
                >
                  Biar bunga yang menemukan ceritanya.
                </h2>
                <p className="mt-3 max-w-lg text-xs leading-6 text-black/55">
                  Lengkapi empat pilihan singkat di bawah ini untuk melihat rekomendasi rangkaian
                  personal sebelum menjelajahi koleksi Kalerose.
                </p>

                <fieldset className="mt-6">
                  <legend className="font-serif text-base">
                    01. Bunga ini akan diberikan untuk siapa?
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {(["Perempuan", "Laki-laki"] as Recipient[]).map((option) => (
                      <button
                        className={`min-h-11 border px-4 text-[10px] uppercase tracking-[0.14em] transition-colors ${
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
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-5">
                  <legend className="font-serif text-base">
                    02. Momen apa yang ingin dibuat lebih berarti?
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {(
                      [
                        ["Birthday", "Ulang Tahun"],
                        ["Romance", "Ungkapan Cinta"],
                        ["Celebration", "Perayaan"],
                        ["Just Because", "Tanpa Alasan Khusus"],
                      ] as [RecommendationOccasion, string][]
                    ).map(([value, label]) => (
                      <button
                        className={`min-h-11 border px-3 text-[9px] uppercase tracking-[0.12em] transition-colors sm:text-[10px] ${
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

                <fieldset className="mt-5">
                  <legend className="font-serif text-base">
                    03. Nuansa warna apa yang paling sesuai?
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {(
                      [
                        "Bold & Romantic Maroon",
                        "Soft Pastel / Nude",
                        "Fresh Green & White",
                        "Pilihan Florist",
                      ] as ChatColor[]
                    ).map((color) => (
                      <button
                        className={`min-h-11 border px-3 text-[9px] uppercase tracking-[0.11em] transition-colors sm:text-[10px] ${
                          recommendationColor === color
                            ? "border-[#6B1D2F] bg-[#6B1D2F] text-white"
                            : "border-black/20 hover:border-black"
                        }`}
                        key={color}
                        onClick={() => setRecommendationColor(color)}
                        type="button"
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-5">
                  <legend className="font-serif text-base">
                    04. Berapa kisaran budget yang disiapkan?
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {(
                      ["< 200k", "200k – 300k", "300k – 500k", "> 500k"] as ChatBudget[]
                    ).map((budget) => (
                      <button
                        className={`min-h-11 border px-3 text-[10px] uppercase tracking-[0.12em] transition-colors ${
                          recommendationBudget === budget
                            ? "border-[#1A3C34] bg-[#1A3C34] text-white"
                            : "border-black/20 hover:border-black"
                        }`}
                        key={budget}
                        onClick={() => setRecommendationBudget(budget)}
                        type="button"
                      >
                        {budget}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-7 flex items-center justify-end border-t border-black/15 pt-5">
                  <button
                    className="button-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-35 sm:w-auto"
                    disabled={!isFormComplete}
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