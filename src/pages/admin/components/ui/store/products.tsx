import { useState, type FormEvent } from "react";
import { categories, idr, prices, type Photo, type Product } from "./model";
import { Modal, problem, Status } from "./controls";

const blank = (): Product => ({
  id: "",
  name: "",
  category: categories[0],
  description: "",
  priceType: "fixed",
  price: null,
  priceNote: "",
  variants: [],
  images: [],
  available: true,
  publication: "draft",
  created: "",
  updated: "",
});

async function readPhoto(file: File): Promise<Photo> {
  if (!file.size || file.size > 3 * 1024 * 1024) throw new Error("Pilih foto dengan ukuran maksimal 3 MB.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp =
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!((png && file.type === "image/png") || (jpeg && file.type === "image/jpeg") || (webp && file.type === "image/webp"))) {
    throw new Error("Gunakan foto PNG, JPEG, atau WebP yang valid.");
  }
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("Isi foto tidak dapat dibaca.");
  });
  const tooLarge = image.width * image.height > 16_000_000;
  image.close();
  if (tooLarge) throw new Error("Dimensi foto terlalu besar. Pilih foto hingga 16 megapiksel.");
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Foto belum berhasil dibaca."));
    reader.readAsDataURL(file);
  });
  return { id: crypto.randomUUID(), label: "Foto produk", url };
}

const CATEGORIES_KEY = "kalerose_product_categories_v1";
const ADDONS_KEY = "kalerose_product_addons_v1";
const DEFAULT_PUBLIC_CATEGORIES = ["Bouquet", "Arrangement", "Cut Flowers", "Custom"];

type AddOnItem = {
  id: number;
  name: string;
  price: string;
};

const DEFAULT_ADDONS: AddOnItem[] = [
  { id: 1, name: "Amplop & Kartu Ucapan", price: "15.000" },
  { id: 2, name: "Surat Custom", price: "25.000" },
];

function getStoredPublicCategories(): string[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (!raw) return DEFAULT_PUBLIC_CATEGORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PUBLIC_CATEGORIES;
  } catch {
    return DEFAULT_PUBLIC_CATEGORIES;
  }
}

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

export function ProductManager({
  products,
  save,
  startAdd,
}: {
  products: Product[];
  save: (product: Product) => void;
  startAdd: boolean;
}) {
  const [draft, setDraft] = useState<Product | null>(() => (startAdd ? blank() : null));
  const [view, setView] = useState<"table" | "grid">("table");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [archive, setArchive] = useState<Product | null>(null);
  const [showAllRows, setShowAllRows] = useState(false);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [addonsModalOpen, setAddonsModalOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const visible = products.filter(
    (product) =>
      (includeArchived || product.publication !== "archived") &&
      (!category || product.category === category) &&
      (product.name + " " + product.id).toLowerCase().includes(query.trim().toLowerCase())
  );

  const displayed = query.trim() || category || showAllRows ? visible : visible.slice(0, 5);

  const openEditor = (product: Product) => {
    setError("");
    setMessage("");
    setDraft(product);
  };

  function submit(product: Product) {
    save(product);
    setDraft(null);
    setArchive(null);
    setError("");
    setMessage("Produk berhasil disimpan ke database.");
  }

  const actions = (product: Product) => (
    <div className="store-actions">
      <button type="button" className="text-button" onClick={() => openEditor(product)}>
        {product.publication === "archived" ? "Lihat detail" : "Lihat dan edit"}
      </button>
      {product.publication !== "archived" && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setError("");
            setArchive(product);
          }}
        >
          Arsipkan
        </button>
      )}
    </div>
  );

  return (
    <section className="panel store-panel mb-6" aria-label="Kelola produk database">
      <div className="panel-heading">
        <div>
          <h2>Kelola Produk Database ({products.length} produk)</h2>
          <p>Tambah produk baru atau ubah harga/stok langsung di PostgreSQL. Galeri katalog lengkap tersedia di bawah.</p>
        </div>
        <div className="store-actions">
          <button type="button" className="text-button" onClick={() => setCategoriesModalOpen(true)}>
            Kelola Kategori
          </button>
          <button type="button" className="text-button" onClick={() => setAddonsModalOpen(true)}>
            Kelola Add-on
          </button>
          <button type="button" className="text-button" onClick={() => setShowAllRows((prev) => !prev)}>
            {showAllRows ? "Ringkas (5 baris)" : `Lihat semua (${visible.length})`}
          </button>
          <button type="button" className="guide-primary" onClick={() => openEditor(blank())}>
            Tambah produk
          </button>
        </div>
      </div>

      <div className="store-fields">
        <label>
          Cari produk
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Kategori
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Semua kategori</option>
            {categories.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label>
          Tampilan
          <select value={view} onChange={(event) => setView(event.target.value === "grid" ? "grid" : "table")}>
            <option value="table">Tabel</option>
            <option value="grid">Kartu</option>
          </select>
        </label>
        <label className="store-check">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(event) => setIncludeArchived(event.target.checked)}
          />{" "}
          Tampilkan arsip
        </label>
      </div>

      {!displayed.length && <p role="status">Tidak ada produk yang sesuai. Ubah pencarian atau kategori.</p>}

      {view === "table" && displayed.length > 0 && (
        <div className="directory-table" tabIndex={0} role="region" aria-label="Daftar produk database">
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Status</th>
                <th>Tindakan</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((product) => (
                <tr key={product.id}>
                  <th scope="row">{product.name}</th>
                  <td>{product.category}</td>
                  <td>{product.price === null ? prices[product.priceType] : idr(product.price)}</td>
                  <td>
                    {product.publication === "archived"
                      ? "Arsip"
                      : product.publication === "draft"
                        ? "Draf"
                        : product.available
                          ? "Tersedia"
                          : "Tidak tersedia"}
                  </td>
                  <td>{actions(product)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === "grid" && (
        <div className="store-grid">
          {displayed.map((product) => (
            <article className="panel" key={product.id}>
              {product.images[0] && (
                <img className="store-photo" src={product.images[0].url} alt={product.images[0].label} />
              )}
              <h3>{product.name}</h3>
              <p>
                {product.category} · {product.price === null ? prices[product.priceType] : idr(product.price)}
              </p>
              {actions(product)}
            </article>
          ))}
        </div>
      )}

      <Status message={message} />

      {draft && <ProductEditor initial={draft} close={() => setDraft(null)} submit={submit} />}

      {categoriesModalOpen && (
        <PublicCategoriesModal
          close={() => setCategoriesModalOpen(false)}
          onSaved={(next) => {
            localStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
            window.dispatchEvent(new Event("kalerose:categories-updated"));
            setMessage("Kategori katalog berhasil diperbarui.");
            setCategoriesModalOpen(false);
          }}
        />
      )}

      {addonsModalOpen && (
        <AddOnsModal
          close={() => setAddonsModalOpen(false)}
          onSaved={(next) => {
            localStorage.setItem(ADDONS_KEY, JSON.stringify(next));
            window.dispatchEvent(new Event("kalerose:addons-updated"));
            setMessage("Daftar add-on produk berhasil diperbarui.");
            setAddonsModalOpen(false);
          }}
        />
      )}

      {archive && (
        <Modal title="Arsipkan produk?" close={() => setArchive(null)}>
          <p>{archive.name} akan ditandai tidak tersedia di kasir dan database.</p>
          <Status error={error} />
          <button
            type="button"
            className="guide-primary mt-3"
            onClick={() => {
              try {
                submit({ ...archive, publication: "archived" });
                setMessage("Produk berhasil diarsipkan di database.");
              } catch (cause) {
                setError(problem(cause));
              }
            }}
          >
            Konfirmasi arsip
          </button>
        </Modal>
      )}
    </section>
  );
}

function ProductEditor({
  initial,
  close,
  submit,
}: {
  initial: Product;
  close: () => void;
  submit: (product: Product) => void;
}) {
  const [product, setProduct] = useState(initial);
  const [variant, setVariant] = useState("");
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const archived = product.publication === "archived";
  const set = <K extends keyof Product>(key: K, value: Product[K]) =>
    setProduct((current) => ({ ...current, [key]: value }));

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      submit(product);
    } catch (cause) {
      setError(problem(cause));
    }
  }

  return (
    <Modal title={archived ? "Detail produk arsip" : product.id ? "Edit produk" : "Tambah produk"} close={close}>
      {product.id && (
        <p>
          ID {product.id} · Diperbarui {new Date(product.updated).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}{" "}
          WIB
        </p>
      )}
      <form onSubmit={onSubmit} className="store-panel">
        <fieldset disabled={archived || reading} className="store-fields">
          <label>
            Nama produk
            <input required maxLength={150} value={product.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label>
            Kategori
            <select
              value={product.category}
              onChange={(e) => set("category", e.target.value as Product["category"])}
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            Deskripsi
            <textarea
              value={product.description}
              maxLength={500}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
          <label>
            Jenis harga
            <select
              value={product.priceType}
              onChange={(e) => {
                const priceType = e.target.value as Product["priceType"];
                setProduct((row) => ({ ...row, priceType, price: priceType === "fixed" ? row.price : null }));
              }}
            >
              {Object.entries(prices).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {product.priceType === "fixed" && (
            <label>
              Harga tetap (Rp)
              <input
                required
                type="number"
                step="1"
                min="0"
                max="2147483647"
                value={product.price ?? ""}
                onChange={(e) => set("price", e.target.value === "" ? null : e.target.valueAsNumber)}
              />
            </label>
          )}
          <label>
            Catatan harga
            <input maxLength={200} value={product.priceNote} onChange={(e) => set("priceNote", e.target.value)} />
          </label>
          <label>
            Status publikasi
            <select
              value={product.publication}
              onChange={(e) => set("publication", e.target.value as Product["publication"])}
            >
              <option value="draft">Draf</option>
              <option value="published">Aktif untuk kasir</option>
              {archived && <option value="archived">Arsip</option>}
            </select>
          </label>
          <label className="store-check">
            <input
              type="checkbox"
              checked={product.available}
              onChange={(e) => set("available", e.target.checked)}
            />{" "}
            Tersedia secara manual
          </label>
        </fieldset>

        <div className="store-fields">
          <label>
            Nama varian
            <input
              disabled={archived}
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              maxLength={80}
              placeholder="Contoh Reguler"
            />
          </label>
          <button
            type="button"
            className="text-button"
            disabled={archived || !variant.trim()}
            onClick={() => {
              set("variants", [...product.variants, { id: crypto.randomUUID(), name: variant.trim() }]);
              setVariant("");
            }}
          >
            Tambah varian
          </button>
        </div>

        <ul>
          {product.variants.map((v) => (
            <li key={v.id}>
              {v.name}{" "}
              {!archived && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() =>
                    set(
                      "variants",
                      product.variants.filter((row) => row.id !== v.id)
                    )
                  }
                >
                  Hapus varian {v.name}
                </button>
              )}
            </li>
          ))}
        </ul>

        <div className="store-fields">
          <label>
            Unggah foto produk
            <input
              disabled={archived || reading || product.images.length >= 4}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setReading(true);
                setError("");
                setMessage("Memeriksa foto…");
                try {
                  const photo = await readPhoto(file);
                  setProduct((current) => ({ ...current, images: [...current.images, photo] }));
                  setMessage("Foto siap disimpan.");
                } catch (cause) {
                  setError(problem(cause));
                  setMessage("");
                } finally {
                  setReading(false);
                }
              }}
            />
          </label>
        </div>

        <p>Maksimal empat foto, 3 MB per foto. Foto pertama adalah foto utama.</p>

        <div className="store-grid">
          {product.images.map((photo, index) => (
            <div key={photo.id}>
              <img className="store-photo" src={photo.url} alt={index === 0 ? "Foto utama" : "Foto galeri"} />
              {!archived && (
                <div className="store-actions">
                  {index > 0 && (
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => set("images", [photo, ...product.images.filter((row) => row.id !== photo.id)])}
                    >
                      Jadikan utama
                    </button>
                  )}
                  <button
                    className="text-button"
                    type="button"
                    onClick={() =>
                      set(
                        "images",
                        product.images.filter((row) => row.id !== photo.id)
                      )
                    }
                  >
                    Hapus foto
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <Status error={error} message={message} />

        {!archived && (
          <button type="submit" className="guide-primary" disabled={reading}>
            Simpan produk
          </button>
        )}
      </form>
    </Modal>
  );
}

function PublicCategoriesModal({
  close,
  onSaved,
}: {
  close: () => void;
  onSaved: (next: string[]) => void;
}) {
  const [items, setItems] = useState<string[]>(() => getStoredPublicCategories());
  const [newCategory, setNewCategory] = useState("");

  const addCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (items.some((item) => item.toLowerCase() === trimmed.toLowerCase())) return;
    setItems((prev) => [...prev, trimmed]);
    setNewCategory("");
  };

  return (
    <Modal title="Kelola Kategori Katalog" close={close}>
      <p>Tambah atau hapus pilihan kategori yang tampil pada filter katalog website.</p>
      <div className="store-fields mt-3">
        <label>
          Kategori baru
          <input
            value={newCategory}
            placeholder="Contoh: Standing Flower"
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCategory();
              }
            }}
          />
        </label>
        <button type="button" className="guide-primary" onClick={addCategory}>
          + Tambah
        </button>
      </div>
      <ul className="mt-4 space-y-2">
        {items.map((item, idx) => (
          <li
            key={`${item}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          >
            <span>{item}</span>
            <button
              type="button"
              className="text-button"
              disabled={items.length <= 1}
              onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>
      <div className="store-actions mt-4">
        <button type="button" className="guide-primary" onClick={() => onSaved(items)}>
          Simpan Kategori
        </button>
      </div>
    </Modal>
  );
}

function AddOnsModal({
  close,
  onSaved,
}: {
  close: () => void;
  onSaved: (next: AddOnItem[]) => void;
}) {
  const [items, setItems] = useState<AddOnItem[]>(() => getStoredAddOns());
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const addAddOn = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setItems((prev) => [...prev, { id: Date.now(), name: trimmed, price: newPrice.trim() }]);
    setNewName("");
    setNewPrice("");
  };

  return (
    <Modal title="Kelola Menu Add-on" close={close}>
      <p>Tambahan opsional yang bisa dipilih pelanggan saat memesan produk lewat WhatsApp.</p>
      <div className="store-fields mt-3">
        <label>
          Nama add-on
          <input
            value={newName}
            placeholder="Contoh: Amplop & Kartu Ucapan"
            onChange={(e) => setNewName(e.target.value)}
          />
        </label>
        <label>
          Harga (Rp)
          <input
            value={newPrice}
            placeholder="15.000 (kosongkan jika gratis)"
            onChange={(e) => setNewPrice(e.target.value)}
          />
        </label>
        <button type="button" className="guide-primary" onClick={addAddOn}>
          + Tambah
        </button>
      </div>
      <ul className="mt-4 space-y-2">
        {items.length === 0 ? (
          <li className="text-sm opacity-70">Belum ada add-on.</li>
        ) : (
          items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            >
              <div>
                <strong>{item.name}</strong>
                <p className="text-xs opacity-70">
                  {item.price.trim() ? `Rp ${item.price}` : "Gratis / Menyesuaikan"}
                </p>
              </div>
              <button
                type="button"
                className="text-button"
                onClick={() => setItems((prev) => prev.filter((row) => row.id !== item.id))}
              >
                Hapus
              </button>
            </li>
          ))
        )}
      </ul>
      <div className="store-actions mt-4">
        <button type="button" className="guide-primary" onClick={() => onSaved(items)}>
          Simpan Add-on
        </button>
      </div>
    </Modal>
  );
}