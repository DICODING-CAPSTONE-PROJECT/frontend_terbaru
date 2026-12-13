import { calculateMoneyBouquet } from "@/services/catalog-business";
import { useCatalogData } from "@/hooks/useCatalogData";
import { useEffect, useRef, useState } from "react";
import {
  categories,
  emptyDraft,
  hasPersonalCustomerData,
  idr,
  prices,
  quoteOrder,
  type Draft,
  type LineInput,
  type Order,
  type Product,
  type Quote,
} from "./model";
import { Modal, problem, Status } from "./controls";
import { Receipt } from "./receipt";

const POS_PAGE_SIZE = 24;

export function Pos({
  products,
  save,
}: {
  products: Product[];
  save: (draft: Draft, key: string, quote: Quote) => Order;
}) {
  const [draft, setDraft] = useState(emptyDraft);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [displayLimit, setDisplayLimit] = useState(POS_PAGE_SIZE);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const request = useRef<string | null>(null);
  const submitting = useRef(false);
  const cartPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDisplayLimit(POS_PAGE_SIZE);
  }, [query, category]);

  const visible = products.filter(
    (product) =>
      product.available &&
      product.publication === "published" &&
      (!category || product.category === category) &&
      (product.name + " " + product.id).toLowerCase().includes(query.trim().toLowerCase())
  );

  const paginatedProducts = visible.slice(0, displayLimit);
  const hasMore = displayLimit < visible.length;
  const requiresPdpConsent = hasPersonalCustomerData(draft);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    request.current = null;
    setDraft((current) => {
      const next = { ...current, [key]: value };
      if (!hasPersonalCustomerData(next)) {
        next.isConsentGiven = false;
      }
      return next;
    });
  };

  const changeLine = (index: number, patch: Partial<LineInput>) =>
    set(
      "lines",
      draft.lines.map((line, i) => (i === index ? { ...line, ...patch } : line))
    );

  function handleAddToCart(product: Product) {
    request.current = null;
    setDraft((current) => {
      const existingIndex =
        product.priceType === "fixed" && product.variants.length === 0
          ? current.lines.findIndex(
              (line) => line.productId === product.id && !line.variantId && line.custom === null
            )
          : -1;

      if (existingIndex >= 0) {
        const updatedLines = current.lines.map((line, idx) =>
          idx === existingIndex ? { ...line, quantity: line.quantity + 1 } : line
        );
        return { ...current, lines: updatedLines };
      }

      return {
        ...current,
        lines: [
          ...current.lines,
          { productId: product.id, variantId: "", quantity: 1, custom: null, reason: "" },
        ],
      };
    });

    setAddedNotice(`"${product.name}" ditambahkan ke keranjang`);
    window.setTimeout(() => {
      setAddedNotice((prev) => (prev === `"${product.name}" ditambahkan ke keranjang` ? null : prev));
    }, 2400);

    if (window.innerWidth < 1280 && cartPanelRef.current) {
      cartPanelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function review() {
    try {
      setQuote(quoteOrder(draft, products));
      request.current ??= crypto.randomUUID();
      setError("");
    } catch (cause) {
      setError(problem(cause));
    }
  }

  async function confirm() {
    if (!quote || !request.current || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const saved = await Promise.resolve().then(() => save(draft, request.current!, quote));
      setOrder(saved);
      setQuote(null);
      setDraft(emptyDraft());
      request.current = null;
    } catch (cause) {
      setError(problem(cause) + " Keranjang tetap tersedia. Periksa pesanan dan coba lagi.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const totalItemsInCart = draft.lines.reduce(
    (sum, line) => sum + (Number.isFinite(line.quantity) && line.quantity > 0 ? line.quantity : 0),
    0
  );

  return (
    <section className="panel store-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2>Kasir &amp; Pesanan Baru</h2>
          <p>Pilih produk di sebelah kiri, lalu atur jumlah dan pembayaran di panel keranjang sebelah kanan.</p>
        </div>
        {addedNotice && (
          <div
            role="status"
            className="rounded-lg border border-[#1A3C34]/30 bg-[#1A3C34] px-3.5 py-2 text-xs font-medium text-white shadow-sm"
          >
            ✓ {addedNotice}
          </div>
        )}
      </div>

      {/* LAYOUT 2 KOLOM: Katalog Produk (Kiri) + Keranjang Sticky (Kanan) */}
      <div className="mt-5 grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* KOLOM KIRI: FILTER & KATALOG PRODUK */}
        <div className="space-y-4 xl:col-span-7">
          <section className="store-panel !mt-0" aria-label="Pilihan produk">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3>Pilih Produk ({visible.length})</h3>
              {totalItemsInCart > 0 && (
                <button
                  type="button"
                  onClick={() => cartPanelRef.current?.scrollIntoView({ behavior: "smooth" })}
                  className="rounded-full bg-[#6B1D2F] px-3 py-1 text-xs font-semibold text-white xl:hidden"
                >
                  Lihat Keranjang ({totalItemsInCart})
                </button>
              )}
            </div>

            <div className="store-fields mt-3">
              <label>
                Cari produk kasir
                <input
                  type="search"
                  placeholder="Ketik nama buket atau kode..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label>
                Kategori produk
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Semua kategori</option>
                  {categories.map((row) => (
                    <option key={row}>{row}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* GRID PRODUK SEJAJAR */}
            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
              {paginatedProducts.map((product) => {
                const qtyInCart = draft.lines
                  .filter((l) => l.productId === product.id)
                  .reduce((acc, l) => acc + (Number.isFinite(l.quantity) ? l.quantity : 0), 0);

                return (
                  <article
                    key={product.id}
                    className={`group flex h-full flex-col justify-between overflow-hidden rounded-xl border transition-all duration-200 ${
                      qtyInCart > 0
                        ? "border-[#1A3C34] bg-[#F4F8F6] shadow-sm"
                        : "border-black/10 bg-white hover:-translate-y-0.5 hover:border-[#6B1D2F]/45 hover:shadow-md"
                    }`}
                  >
                    <div>
                      <div className="relative aspect-square w-full overflow-hidden bg-[#F4EFE9]">
                        {product.images[0] ? (
                          <img
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            src={product.images[0].url}
                            alt={product.name}
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs opacity-40">
                            Tanpa Foto
                          </div>
                        )}
                        {qtyInCart > 0 && (
                          <span className="absolute right-2 top-2 rounded-full bg-[#1A3C34] px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                            {qtyInCart}x
                          </span>
                        )}
                      </div>

                      <div className="p-3 pb-0">
                        <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#6B1D2F]/80">
                          {product.category}
                        </span>

                        <h4 className="mt-1 line-clamp-2 min-h-[2.5rem] font-serif text-[15px] font-medium leading-snug text-[#1F1A18] group-hover:text-[#6B1D2F]">
                          {product.name}
                        </h4>

                        <div className="mt-1.5 min-h-[1.75rem]">
                          {product.price !== null ? (
                            <span className="inline-block text-xs font-bold tracking-tight text-[#1A3C34]">
                              {idr(product.price)}
                            </span>
                          ) : (
                            <span className="inline-block rounded-md border border-[#6B1D2F]/20 bg-[#FBF7F5] px-2 py-0.5 text-[10px] font-semibold text-[#6B1D2F]">
                              {prices[product.priceType]}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 pt-2.5">
                      <button
                        type="button"
                        aria-label={`Tambah ${product.name}`}
                        onClick={() => handleAddToCart(product)}
                        className="w-full rounded-lg border border-[#1A3C34] bg-[#1A3C34] px-2.5 py-2 text-center text-[11px] font-semibold tracking-wide text-white transition-colors hover:bg-[#132C26]"
                      >
                        + Keranjang
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {!visible.length && (
              <p role="status" className="mt-4 text-sm opacity-70">
                Produk belum ditemukan. Ubah pencarian atau kategori, atau periksa status produk.
              </p>
            )}

            {hasMore && (
              <div className="mt-5 flex flex-col items-center gap-2">
                <p className="text-xs opacity-60">
                  Menampilkan {paginatedProducts.length} dari {visible.length} produk
                </p>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setDisplayLimit((prev) => prev + POS_PAGE_SIZE)}
                >
                  Tampilkan lebih banyak
                </button>
              </div>
            )}
          </section>
        </div>

        {/* KOLOM KANAN: KERANJANG & FORM CHECKOUT STICKY */}
        <div ref={cartPanelRef} className="space-y-4 xl:sticky xl:top-6 xl:col-span-5">
          {/* KERANJANG PESANAN */}
          <section className="store-panel !mt-0 border-2 border-[#1A3C34]/20" aria-label="Keranjang pesanan">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <h3 className="!m-0">Keranjang Pesanan ({totalItemsInCart} item)</h3>
              {draft.lines.length > 0 && (
                <button
                  type="button"
                  className="text-xs font-medium text-[#6B1D2F] underline"
                  onClick={() => set("lines", [])}
                >
                  Kosongkan
                </button>
              )}
            </div>

            {draft.lines.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium opacity-75">Keranjang masih kosong</p>
                <p className="mt-1 text-xs opacity-60">
                  Klik tombol <strong>+ Keranjang</strong> pada produk di sebelah kiri untuk memulai transaksi.
                </p>
              </div>
            ) : (
              <div className="mt-3 max-h-[340px] space-y-3 overflow-y-auto pr-1">
                {draft.lines.map((line, index) => {
                  const product = products.find((row) => row.id === line.productId);
                  const productImage = product?.images[0]?.url;

                  return (
                    <fieldset
                      className="rounded-xl border border-black/10 bg-black/[0.02] p-3"
                      key={`${line.productId}-${index}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-[#F4EFE9]">
                            {productImage ? (
                              <img
                                src={productImage}
                                alt={product?.name ?? "Foto produk"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] opacity-45">
                                Foto
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-serif text-sm font-medium text-[#1F1A18]">
                              {index + 1}. {product?.name ?? "Produk tidak tersedia"}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-[#1A3C34]">
                              {product?.price === null
                                ? prices[product.priceType]
                                : product
                                  ? idr(product.price)
                                  : "-"}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Kurangi jumlah"
                            onClick={() =>
                              line.quantity > 1
                                ? changeLine(index, { quantity: line.quantity - 1 })
                                : set(
                                    "lines",
                                    draft.lines.filter((_, i) => i !== index)
                                  )
                            }
                            className="flex size-6 items-center justify-center rounded border border-black/20 bg-white text-xs font-bold"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            max="999"
                            step="1"
                            aria-label="Jumlah"
                            className="w-12 rounded border border-black/20 bg-white px-1.5 py-0.5 text-center text-xs"
                            value={Number.isFinite(line.quantity) ? line.quantity : ""}
                            onChange={(e) => changeLine(index, { quantity: e.target.valueAsNumber })}
                          />
                          <button
                            type="button"
                            aria-label="Tambah jumlah"
                            onClick={() => changeLine(index, { quantity: (line.quantity || 0) + 1 })}
                            className="flex size-6 items-center justify-center rounded border border-black/20 bg-white text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {!!product?.variants.length && (
                        <label className="mt-2 block text-xs">
                          Varian
                          <select
                            value={line.variantId}
                            onChange={(e) => changeLine(index, { variantId: e.target.value })}
                          >
                            <option value="">Pilih varian</option>
                            {product.variants.map((row) => (
                              <option key={row.id} value={row.id}>
                                {row.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      {product?.category === "Money Bouquet" && product.priceType !== "fixed" && (
                        <UseBouquetPrice apply={(value) => changeLine(index, { custom: value })} />
                      )}

                      {product && product.priceType !== "fixed" && (
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <label className="text-xs">
                            Harga disepakati (Rp)
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={line.custom ?? ""}
                              onChange={(e) =>
                                changeLine(index, {
                                  custom: e.target.value === "" ? null : e.target.valueAsNumber,
                                })
                              }
                            />
                          </label>
                          <label className="text-xs">
                            Alasan harga khusus
                            <input
                              value={line.reason}
                              maxLength={150}
                              onChange={(e) => changeLine(index, { reason: e.target.value })}
                            />
                          </label>
                        </div>
                      )}

                      <div className="mt-2 flex justify-end">
                        <button
                          className="text-[11px] font-medium text-[#6B1D2F] hover:underline"
                          type="button"
                          onClick={() =>
                            set(
                              "lines",
                              draft.lines.filter((_, i) => i !== index)
                            )
                          }
                        >
                          Hapus item
                        </button>
                      </div>
                    </fieldset>
                  );
                })}
              </div>
            )}
          </section>

          {/* INFORMASI PELANGGAN + PERSETUJUAN PENYIMPANAN DATA */}
          <section className="store-panel !mt-0" aria-label="Informasi pesanan">
            <h3>Informasi Pelanggan</h3>
            <div className="store-fields">
              <label>
                Nama pelanggan (opsional)
                <input
                  placeholder="Kosongkan untuk Pelanggan Umum"
                  value={draft.customer}
                  maxLength={100}
                  onChange={(e) => set("customer", e.target.value)}
                />
              </label>
              <label>
                Kontak / WhatsApp (opsional)
                <input
                  placeholder="Contoh: 0812xxxxxxxx"
                  value={draft.contact}
                  maxLength={40}
                  onChange={(e) => set("contact", e.target.value)}
                />
              </label>

              {/* FORM PERSETUJUAN PENYIMPANAN DATA (MUNCUL OTOMATIS JIKA DATA PRIBADI DIISI) */}
              {requiresPdpConsent && (
                <div className="col-span-full rounded-xl border border-[#6B1D2F]/30 bg-[#FBF7F5] p-3">
                  <label className="!flex !flex-row items-start gap-2.5 text-xs leading-5 text-[#503832] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isConsentGiven}
                      onChange={(e) => set("isConsentGiven", e.target.checked)}
                      className="mt-0.5 size-4 shrink-0 accent-[#6B1D2F]"
                    />
                    <span>
                      <strong>Persetujuan Penyimpanan Data:</strong> Pelanggan setuju nama dan nomor
                      kontaknya disimpan untuk pencatatan riwayat transaksi serta layanan Kalerose
                      Florist.
                    </span>
                  </label>
                </div>
              )}

              <label>
                Tanggal pesanan (WIB)
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => set("date", e.target.value)}
                />
              </label>
              <label>
                Kanal pesanan
                <select
                  value={draft.channel}
                  onChange={(e) => set("channel", e.target.value as Draft["channel"])}
                >
                  <option>Toko</option>
                  <option>WhatsApp</option>
                </select>
              </label>
              <label>
                Terima pesanan
                <select
                  value={draft.fulfillment}
                  onChange={(e) => {
                    const fulfillment = e.target.value as Draft["fulfillment"];
                    request.current = null;
                    setDraft((row) => ({
                      ...row,
                      fulfillment,
                      shipping: fulfillment === "Ambil sendiri" ? 0 : row.shipping,
                    }));
                  }}
                >
                  <option>Ambil sendiri</option>
                  <option>Kirim</option>
                </select>
              </label>
              <label>
                Catatan (opsional)
                <textarea
                  maxLength={500}
                  rows={2}
                  value={draft.notes}
                  onChange={(e) => set("notes", e.target.value)}
                />
              </label>
            </div>
          </section>

          {/* BIAYA & PEMBAYARAN */}
          <section className="store-panel !mt-0" aria-label="Biaya dan pembayaran">
            <h3>Biaya &amp; Pembayaran</h3>
            <div className="store-fields">
              {draft.fulfillment === "Kirim" && (
                <label>
                  Ongkir (Rp)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={Number.isFinite(draft.shipping) ? draft.shipping : ""}
                    onChange={(e) => set("shipping", e.target.valueAsNumber)}
                  />
                </label>
              )}
              <label>
                Diskon (Rp)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={Number.isFinite(draft.discount) ? draft.discount : ""}
                  onChange={(e) => set("discount", e.target.valueAsNumber)}
                />
              </label>
              {draft.discount > 0 && (
                <label>
                  Alasan diskon
                  <input
                    value={draft.discountReason}
                    maxLength={150}
                    onChange={(e) => set("discountReason", e.target.value)}
                  />
                </label>
              )}
              <label>
                Metode pembayaran
                <select
                  value={draft.method}
                  onChange={(e) => {
                    const method = e.target.value as Draft["method"];
                    request.current = null;
                    setDraft((row) => ({
                      ...row,
                      method,
                      payment: "pending",
                      cash: 0,
                      paymentReference: "",
                    }));
                  }}
                >
                  <option>Tunai</option>
                  <option>QRIS</option>
                  <option>Transfer</option>
                </select>
              </label>
              <label>
                Status pembayaran
                <select
                  value={draft.payment}
                  onChange={(e) => set("payment", e.target.value as Draft["payment"])}
                >
                  <option value="pending">Belum dibayar</option>
                  <option value="paid">Lunas</option>
                </select>
              </label>
              {draft.payment === "paid" &&
                (draft.method === "Tunai" ? (
                  <label>
                    Uang diterima (Rp)
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={Number.isFinite(draft.cash) ? draft.cash : ""}
                      onChange={(e) => set("cash", e.target.valueAsNumber)}
                    />
                  </label>
                ) : (
                  <label>
                    Referensi pembayaran
                    <input
                      maxLength={100}
                      value={draft.paymentReference}
                      onChange={(e) => set("paymentReference", e.target.value)}
                    />
                  </label>
                ))}
            </div>

            <Status error={!quote ? error : undefined} />
            <button
              className="guide-primary mt-4 w-full justify-center"
              type="button"
              onClick={review}
            >
              Periksa pesanan ({totalItemsInCart} item)
            </button>
          </section>
        </div>
      </div>

      {quote && (
        <Modal
          title="Periksa sebelum menyimpan"
          close={() => {
            if (!busy) setQuote(null);
          }}
        >
          <p>
            {draft.date} · {draft.fulfillment} · {draft.method} ·{" "}
            {draft.payment === "paid" ? "Lunas" : "Belum dibayar"}
          </p>
          {requiresPdpConsent && (
            <p className="mt-1 text-xs font-medium text-[#1A3C34]">
              ✓ Persetujuan penyimpanan data pelanggan telah dicatat.
            </p>
          )}
          <ul>
            {quote.items.map((item, index) => (
              <li key={index}>
                {item.name}
                {item.variant && " · " + item.variant} × {item.quantity} · {idr(item.subtotal)}
              </li>
            ))}
          </ul>
          <p>
            Subtotal produk {idr(quote.subtotal - quote.addOns)} · Tambahan {idr(quote.addOns)} ·
            Ongkir {idr(draft.shipping)} · Diskon {idr(draft.discount)}
          </p>
          <p>
            <strong>Total {idr(quote.total)}</strong>
            {quote.change !== null && " · Kembalian " + idr(quote.change)}
          </p>
          <Status error={error} />
          <button
            type="button"
            className="guide-primary mt-3"
            disabled={busy}
            onClick={() => void confirm()}
          >
            {busy ? "Menyimpan…" : "Simpan pesanan"}
          </button>
        </Modal>
      )}
      {order && <Receipt order={order} isNew close={() => setOrder(null)} />}
    </section>
  );
}

function UseBouquetPrice({ apply }: { apply: (amount: number) => void }) {
  const { data } = useCatalogData();
  const [units, setUnits] = useState("");
  const [currency, setCurrency] = useState("");
  const estimate = calculateMoneyBouquet(data?.money_rates ?? [], units, currency);
  return (
    <details className="guide-details mt-2">
      <summary>Hitung Buket Uang dari aturan katalog</summary>
      <div className="store-fields">
        <label>
          Jumlah lembar
          <input inputMode="numeric" value={units} onChange={(e) => setUnits(e.target.value)} />
        </label>
        <label>
          Pecahan rupiah
          <input
            inputMode="numeric"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          />
        </label>
      </div>
      {estimate.valid && (
        <p>
          {estimate.total !== null && Number.isSafeInteger(estimate.total)
            ? "Perkiraan " + idr(estimate.total)
            : "Tarif perlu konfirmasi."}
        </p>
      )}
      <button
        type="button"
        className="text-button"
        disabled={estimate.total === null || !Number.isSafeInteger(estimate.total)}
        onClick={() => {
          if (estimate.total !== null) apply(estimate.total);
        }}
      >
        Gunakan estimasi pada pesanan
      </button>
    </details>
  );
}