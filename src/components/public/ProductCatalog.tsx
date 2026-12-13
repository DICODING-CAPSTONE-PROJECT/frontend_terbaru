﻿import { useEffect, useRef, useState } from "react";
import { Arrow } from "./Icons";
import { formatProductPrice, type Product } from "../../data/kaleroseData";

interface ProductCatalogProps {
  filterType: "occasion" | "price";
  chooseFilterType: (type: "occasion" | "price") => void;
  filterOptions: string[];
  filter: string;
  setFilter: (option: string) => void;
  visibleProducts: Product[];
  highlightedProductName?: string;
}

const PAGE_SIZE = 12;

export function ProductCatalog({
  filterType,
  chooseFilterType,
  filterOptions,
  filter,
  setFilter,
  visibleProducts,
  highlightedProductName = "",
}: ProductCatalogProps) {
  const [displayLimit, setDisplayLimit] = useState(PAGE_SIZE);
  const highlightedCardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setDisplayLimit(PAGE_SIZE);
  }, [filter, filterType, highlightedProductName]);

  // Auto-scroll presisi ke tengah kartu produk yang dipilih dari chatbot
  useEffect(() => {
    if (!highlightedProductName) return;

    const scrollTimer = window.setTimeout(() => {
      if (highlightedCardRef.current) {
        highlightedCardRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }, 220);

    return () => window.clearTimeout(scrollTimer);
  }, [highlightedProductName]);

  const paginatedProducts = visibleProducts.slice(0, displayLimit);
  const hasMore = displayLimit < visibleProducts.length;
  const normalizedTarget = highlightedProductName.trim().toLowerCase();

  const buildWhatsAppMessage = (product: Product) => {
    const priceText = formatProductPrice(product);
    if (product.priceType !== "fixed") {
      return `Halo Admin Kalerose, saya tertarik dengan *${product.name}* (${priceText}). Boleh info detail, ketersediaan, dan estimasi harganya?`;
    }
    return `Halo Admin Kalerose, saya ingin memesan *${product.name}* (${priceText}). Apakah masih tersedia?`;
  };

  return (
    <section id="catalog" className="scroll-mt-20 bg-white py-24 md:py-36">
      <div className="page-grid">
        <div className="grid gap-10 border-b border-black pb-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="eyebrow mb-5">01 &middot; The collection</p>
            <h2 className="font-serif text-5xl leading-[0.95] tracking-[-0.045em] md:text-7xl">
              Flowers for
              <br />
              every feeling.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-black/60 md:col-span-3">
            Rangkaian segar yang berubah mengikuti musim dan ketersediaan terbaik dari pasar bunga
            kami ({visibleProducts.length} koleksi tersedia).
          </p>
          <div className="flex border border-black md:col-span-3 md:justify-self-end">
            <button
              className={`filter-mode ${filterType === "occasion" ? "active" : ""}`}
              onClick={() => chooseFilterType("occasion")}
              type="button"
            >
              Category
            </button>
            <button
              className={`filter-mode ${filterType === "price" ? "active" : ""}`}
              onClick={() => chooseFilterType("price")}
              type="button"
            >
              Price Range
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto py-6 [scrollbar-width:none]">
          {filterOptions.map((option) => (
            <button
              className={`shrink-0 border px-4 py-2 text-[10px] uppercase tracking-[0.16em] transition-colors ${
                filter === option
                  ? "border-[#1A3C34] bg-[#1A3C34] text-white"
                  : "border-black/20 hover:border-black"
              }`}
              key={option}
              onClick={() => setFilter(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 md:gap-y-16 lg:grid-cols-4">
          {paginatedProducts.map((product, index) => {
            const isHighlighted =
              Boolean(normalizedTarget) &&
              (product.name.trim().toLowerCase() === normalizedTarget ||
                product.name.toLowerCase().includes(normalizedTarget));

            const isPrimaryTarget = isHighlighted && index === 0;
            const isDimmed = Boolean(normalizedTarget) && !isHighlighted;

            return (
              <article
                ref={isPrimaryTarget ? highlightedCardRef : null}
                data-product-card
                className={`group relative transition-all duration-500 ${
                  isHighlighted
                    ? "-translate-y-2 bg-[#F9F5F0] p-3 ring-2 ring-[#6B1D2F] ring-offset-4 shadow-[0_22px_50px_rgba(107,29,47,0.22)]"
                    : isDimmed
                      ? "opacity-45 hover:opacity-100"
                      : ""
                }`}
                key={`${product.id ?? product.name}-${index}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F4EFE9]">
                  <img
                    className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035] ${
                      isHighlighted ? "scale-[1.03]" : ""
                    }`}
                    src={product.image}
                    alt={product.alt || product.name}
                    loading={index > 3 ? "lazy" : "eager"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/kalerose-logo-black.png";
                    }}
                  />
                  <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[8px] uppercase tracking-[0.18em] md:left-3 md:top-3 md:px-3 md:text-[9px]">
                    {product.occasion}
                  </span>

                  {isHighlighted && (
                    <span className="absolute right-2 top-2 bg-[#6B1D2F] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-white shadow-sm md:right-3 md:top-3 md:text-[9px]">
                      Pilihan Anda
                    </span>
                  )}
                </div>

                <div className="pt-4 md:pt-5">
                  <h3
                    className={`font-serif text-[17px] leading-tight md:text-xl ${
                      isHighlighted ? "font-semibold text-[#6B1D2F]" : ""
                    }`}
                  >
                    {product.name}
                  </h3>
                  <p className="mt-2 text-[11px] leading-relaxed tracking-wide text-black/60 md:text-xs">
                    {formatProductPrice(product)}
                  </p>
                  <a
                    className={`mt-4 flex items-center justify-between border-b pb-2 text-[9px] uppercase tracking-[0.16em] transition-colors md:text-[10px] ${
                      isHighlighted
                        ? "border-[#6B1D2F] font-semibold text-[#6B1D2F] hover:text-[#1A3C34]"
                        : "border-black hover:text-[#6B1D2F]"
                    }`}
                    href={`https://wa.me/6285174140768?text=${encodeURIComponent(
                      buildWhatsAppMessage(product)
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {product.priceType !== "fixed"
                      ? "Tanya Admin via WhatsApp"
                      : "Order via WhatsApp"}{" "}
                    <Arrow diagonal />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {hasMore && (
          <div className="mt-14 flex flex-col items-center gap-3">
            <p className="text-xs text-black/50">
              Menampilkan {paginatedProducts.length} dari {visibleProducts.length} produk
            </p>
            <button
              type="button"
              onClick={() => setDisplayLimit((prev) => prev + PAGE_SIZE)}
              className="border border-black px-8 py-3 text-[11px] uppercase tracking-[0.18em] transition-colors hover:border-[#1A3C34] hover:bg-[#1A3C34] hover:text-white"
            >
              Muat Lebih Banyak
            </button>
          </div>
        )}
      </div>
    </section>
  );
}