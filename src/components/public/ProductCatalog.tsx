import { Arrow } from "./Icons";
import { rupiah, type Product } from "../../data/kaleroseData";

interface ProductCatalogProps {
  filterType: "occasion" | "price";
  chooseFilterType: (type: "occasion" | "price") => void;
  filterOptions: string[];
  filter: string;
  setFilter: (option: string) => void;
  visibleProducts: Product[];
}

export function ProductCatalog({
  filterType,
  chooseFilterType,
  filterOptions,
  filter,
  setFilter,
  visibleProducts,
}: ProductCatalogProps) {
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
            kami.
          </p>
          <div className="flex border border-black md:col-span-3 md:justify-self-end">
            <button
              className={`filter-mode ${filterType === "occasion" ? "active" : ""}`}
              onClick={() => chooseFilterType("occasion")}
              type="button"
            >
              Occasion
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
          {visibleProducts.map((product, index) => (
            <article className="group" key={product.name}>
              <div className="relative aspect-[3/4] overflow-hidden bg-[#F4EFE9]">
                <img
                  className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
                  src={product.image}
                  alt={product.alt}
                  loading={index > 3 ? "lazy" : "eager"}
                />
                <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[8px] uppercase tracking-[0.18em] md:left-3 md:top-3 md:px-3 md:text-[9px]">
                  {product.occasion}
                </span>
              </div>
              <div className="pt-4 md:pt-5">
                <h3 className="font-serif text-[17px] leading-tight md:text-xl">
                  {product.name}
                </h3>
                <p className="mt-2 text-[11px] tracking-wide text-black/60 md:text-xs">
                  {rupiah.format(product.price)}
                </p>
                <a
                  className="mt-4 flex items-center justify-between border-b border-black pb-2 text-[9px] uppercase tracking-[0.16em] transition-colors hover:text-[#6B1D2F] md:text-[10px]"
                  href={`https://wa.me/6285174140768?text=${encodeURIComponent(`Halo Kalerose, saya tertarik dengan ${product.name}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Order via WhatsApp <Arrow diagonal />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}