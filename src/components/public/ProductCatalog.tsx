import { useEffect, useRef, useState } from "react";
import { Arrow } from "./Icons";
import { formatProductPrice, type Product } from "../../data/kaleroseData";
import { buildDeliveryOrderMessage, buildWhatsAppUrl } from "../../utils/whatsappHelper";

export type CatalogFilterType = "occasion" | "category" | "price";

interface ProductCatalogProps {
  filterType: CatalogFilterType;
  chooseFilterType: (type: CatalogFilterType) => void;
  filterOptions: string[];
  filter: string;
  setFilter: (option: string) => void;
  visibleProducts: Product[];
  highlightedProductName?: string;
}

type AddOnItem = {
  id: number;
  name: string;
  price: string;
};

const PAGE_SIZE = 12;
const ADDONS_KEY = "kalerose_product_addons_v1";

const DEFAULT_ADDONS: AddOnItem[] = [
  { id: 1, name: "Amplop & Kartu Ucapan", price: "15.000" },
  { id: 2, name: "Surat Custom", price: "25.000" },
];

function getStoredAddOns(): AddOnItem[] {
  try {
    const raw = localStorage.getItem(ADDONS_KEY);
    if (!raw) return DEFAULT_ADDONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ADDONS;
  } catch {
    return DEFAULT_ADDONS;
  }
}

function parseAddOnPrice(priceStr: string): number {
  const digits = priceStr.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`;
}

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
  const [addons, setAddons] = useState<AddOnItem[]>(() => getStoredAddOns());
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [orderNote, setOrderNote] = useState("");

  useEffect(() => {
    setDisplayLimit(PAGE_SIZE);
  }, [filter, filterType, highlightedProductName]);

  useEffect(() => {
    const syncAddOns = () => setAddons(getStoredAddOns());
    window.addEventListener("kalerose:addons-updated", syncAddOns);
    window.addEventListener("storage", syncAddOns);
    return () => {
      window.removeEventListener("kalerose:addons-updated", syncAddOns);
      window.removeEventListener("storage", syncAddOns);
    };
  }, []);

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

  const openOrderModal = (product: Product) => {
    setSelectedProduct(product);
    setSelectedAddonIds([]);
    setOrderNote("");
    setAddons(getStoredAddOns());
  };

  const toggleAddon = (id: number) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedAddons = addons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce(
    (sum, item) => sum + parseAddOnPrice(item.price),
    0,
  );

  const buildWhatsAppMessage = (product: Product) => {
    const addonLabels = selectedAddons.map((a) =>
      a.price.trim() ? `${a.name} (+Rp ${a.price})` : `${a.name} (Gratis/Menyesuaikan)`,
    );
    const estimatedTotal =
      product.priceType === "fixed" && product.price !== null
        ? formatRupiah(product.price + addonsTotal)
        : undefined;

    return buildDeliveryOrderMessage({
      productName: product.name,
      priceLabel: formatProductPrice(product),
      imageUrl: product.image,
      addons: addonLabels,
      estimatedTotal,
      note: orderNote.trim() || undefined,
    });
  };

  const paginatedProducts = visibleProducts.slice(0, displayLimit);
  const hasMore = displayLimit < visibleProducts.length;
  const normalizedTarget = highlightedProductName.trim().toLowerCase();

  return (
    <section id="catalog" className="scroll-mt-20 bg-white py-24 md:py-36">
      <div className="page-grid">
        <div className="grid gap-10 border-b border-black pb-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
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
          <div className="grid w-full grid-cols-3 border border-black md:col-span-4 md:inline-flex md:w-fit md:justify-self-end">
            <button
              className={`filter-mode whitespace-nowrap px-2 py-2.5 text-center text-[9px] sm:px-4 sm:text-[10px] ${
                filterType === "occasion" ? "active" : ""
              }`}
              onClick={() => chooseFilterType("occasion")}
              type="button"
            >
              Occasion
            </button>
            <button
              className={`filter-mode whitespace-nowrap border-x border-black px-2 py-2.5 text-center text-[9px] sm:px-4 sm:text-[10px] ${
                filterType === "category" ? "active" : ""
              }`}
              onClick={() => chooseFilterType("category")}
              type="button"
            >
              Category
            </button>
            <button
              className={`filter-mode whitespace-nowrap px-2 py-2.5 text-center text-[9px] sm:px-4 sm:text-[10px] ${
                filterType === "price" ? "active" : ""
              }`}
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
                  <button
                    className={`mt-4 flex w-full items-center justify-between border-b pb-2 text-left text-[9px] uppercase tracking-[0.16em] transition-colors md:text-[10px] ${
                      isHighlighted
                        ? "border-[#6B1D2F] font-semibold text-[#6B1D2F] hover:text-[#1A3C34]"
                        : "border-black hover:text-[#6B1D2F]"
                    }`}
                    onClick={() => openOrderModal(product)}
                    type="button"
                  >
                    {product.priceType !== "fixed"
                      ? "Tanya Admin via WhatsApp"
                      : "Order via WhatsApp"}{" "}
                    <Arrow diagonal />
                  </button>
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

      {/* Modal Pilih Add-on sebelum ke WhatsApp */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm md:items-center md:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null);
          }}
          role="presentation"
        >
          <div
            aria-modal="true"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-[#F9F5F0] text-black shadow-2xl"
            role="dialog"
          >
            <div className="h-1.5 bg-[#6B1D2F]" />
            <button
              aria-label="Tutup"
              className="absolute right-4 top-5 flex size-9 items-center justify-center border border-black/20 text-xl font-light hover:bg-black hover:text-white"
              onClick={() => setSelectedProduct(null)}
              type="button"
            >
              &times;
            </button>

            <div className="p-6 md:p-8">
              <div className="flex items-center gap-4 border-b border-black/15 pb-5 pr-10">
                <img
                  alt={selectedProduct.name}
                  className="h-20 w-16 shrink-0 bg-[#efe7df] object-cover"
                  src={selectedProduct.image}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/kalerose-logo-black.png";
                  }}
                />
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-[#6B1D2F]">
                    {selectedProduct.occasion}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl leading-tight">
                    {selectedProduct.name}
                  </h3>
                  <p className="mt-1 text-xs text-black/65">
                    {formatProductPrice(selectedProduct)}
                  </p>
                </div>
              </div>

              {addons.length > 0 && (
                <div className="mt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/70">
                    Pilih Add-on (Opsional)
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {addons.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex cursor-pointer items-center justify-between border px-4 py-3 text-xs transition-colors ${
                            checked
                              ? "border-[#6B1D2F] bg-[#6B1D2F]/5"
                              : "border-black/15 bg-white hover:border-black/40"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              checked={checked}
                              className="size-4 accent-[#6B1D2F]"
                              onChange={() => toggleAddon(addon.id)}
                              type="checkbox"
                            />
                            <span className="font-medium text-black">{addon.name}</span>
                          </div>
                          <span className="text-[11px] text-black/65">
                            {addon.price.trim() ? `+Rp ${addon.price}` : "Gratis"}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6">
                <label className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/70">
                    Catatan / Isi Kartu Ucapan (Opsional)
                  </span>
                  <textarea
                    className="mt-2 min-h-20 w-full resize-y border border-black/20 bg-white px-3 py-2 text-xs outline-none focus:border-[#6B1D2F]"
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Tulis ucapan atau request warna/kertas..."
                    value={orderNote}
                  />
                </label>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-black/15 pt-5">
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.16em] text-black/50">
                    Estimasi Total
                  </span>
                  <strong className="font-serif text-xl text-[#6B1D2F]">
                    {selectedProduct.priceType === "fixed" && selectedProduct.price !== null
                      ? formatRupiah(selectedProduct.price + addonsTotal)
                      : "By Request"}
                  </strong>
                </div>
                <a
                  className="button-primary"
                  href={buildWhatsAppUrl(buildWhatsAppMessage(selectedProduct))}
                  onClick={() => setSelectedProduct(null)}
                  rel="noreferrer"
                  target="_blank"
                >
                  Lanjut ke WhatsApp <Arrow diagonal />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
