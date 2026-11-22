import { FormEvent, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { Topbar } from "../../components/admin/AdminUI";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  occasion: string;
  price: string;
  available: boolean;
  image: string;
};

const productImages = [
  "https://images.unsplash.com/photo-1572454591674-2739f30d8c40?auto=format&fit=crop&w=160&q=80",
  "https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=160&q=80",
  "https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=160&q=80",
  "https://images.unsplash.com/photo-1589100534833-475e31a17b4e?auto=format&fit=crop&w=160&q=80",
  "https://images.unsplash.com/photo-1523694576729-dc99e9c0f9b4?auto=format&fit=crop&w=160&q=80",
];

const initialProducts: Product[] = [
  { id: 1, name: "Kalerose Signature", sku: "KR-BQT-001", category: "Bouquet", occasion: "Anniversary", price: "850.000", available: true, image: productImages[0] },
  { id: 2, name: "Blush Garden", sku: "KR-BQT-014", category: "Bouquet", occasion: "Birthday", price: "675.000", available: true, image: productImages[1] },
  { id: 3, name: "White Serenity", sku: "KR-ARR-008", category: "Arrangement", occasion: "Sympathy", price: "1.150.000", available: false, image: productImages[2] },
  { id: 4, name: "Scarlet Romance", sku: "KR-BQT-021", category: "Bouquet", occasion: "Romance", price: "925.000", available: true, image: productImages[3] },
  { id: 5, name: "Natural Reverie", sku: "KR-CST-005", category: "Custom", occasion: "Wedding", price: "1.450.000", available: false, image: productImages[4] },
];

function ProductModal({
  product,
  onClose,
  onSave,
}: {
  product: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "Bouquet");
  const [occasion, setOccasion] = useState(product?.occasion ?? "Birthday");
  const [price, setPrice] = useState(product?.price ?? "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      id: product?.id ?? Date.now(),
      name,
      category,
      occasion,
      price,
      sku: product?.sku ?? `KR-NEW-${String(Date.now()).slice(-3)}`,
      available: product?.available ?? true,
      image: product?.image ?? productImages[0],
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal compact-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="admin-eyebrow">{product ? "EDIT PRODUCT" : "NEW PRODUCT"}</span>
            <h2>{product ? "Update Product" : "Add New Product"}</h2>
            <p>Keep your catalog details and daily offering up to date.</p>
          </div>
          <button type="button" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="full">
              Product Name
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kalerose Signature" />
            </label>
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Bouquet</option>
                <option>Arrangement</option>
                <option>Custom</option>
              </select>
            </label>
            <label>
              Occasion
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Wedding</option>
                <option>Romance</option>
                <option>Sympathy</option>
              </select>
            </label>
            <label className="full">
              Price (Rp)
              <div className="price-input">
                <span>Rp</span>
                <input required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="850.000" />
              </div>
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-button" type="submit">
              {product ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProductsManagePage() {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);

  const visible = products.filter(
    (product) =>
      (category === "All Categories" || product.category === category) &&
      `${product.name} ${product.occasion}`.toLowerCase().includes(query.toLowerCase()),
  );

  const save = (product: Product) => {
    setProducts((items) =>
      items.some((item) => item.id === product.id)
        ? items.map((item) => (item.id === product.id ? product : item))
        : [product, ...items],
    );
    setEditing(undefined);
  };

  return (
    <>
      <Topbar title="Product Catalog" subtitle="Manage product pricing and daily availability.">
        <button type="button" className="primary-button" onClick={() => setEditing(null)}>
          <Icon name="plus" size={18} />
          Add Product
        </button>
      </Topbar>
      <main className="content">
        <section className="panel">
          <div className="panel-head catalog-head">
            <div>
              <h2>Catalog Products</h2>
              <p>{products.length} products across your florist collection</p>
            </div>
            <div className="panel-tools">
              <label className="search-box">
                <Icon name="search" size={17} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." />
              </label>
              <select
                className="select-filter category-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>All Categories</option>
                <option>Bouquet</option>
                <option>Arrangement</option>
                <option>Custom</option>
              </select>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category / Occasion</th>
                  <th>Price</th>
                  <th>Daily Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <img src={product.image} alt="" />
                        <div>
                          <strong>{product.name}</strong>
                          <small>{product.sku}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="tag-pair">
                        <span>{product.category}</span>
                        <small>{product.occasion}</small>
                      </div>
                    </td>
                    <td>
                      <strong>Rp {product.price}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`stock-toggle ${product.available ? "on" : ""}`}
                        onClick={() =>
                          setProducts((items) =>
                            items.map((item) =>
                              item.id === product.id
                                ? { ...item, available: !item.available }
                                : item,
                            ),
                          )
                        }
                      >
                        <i>
                          <b />
                        </i>
                        <span>{product.available ? "Available" : "Sold Out Today"}</span>
                      </button>
                    </td>
                    <td>
                      <div className="action-buttons labeled-actions">
                        <button type="button" onClick={() => setEditing(product)}>
                          <Icon name="edit" size={16} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() =>
                            setProducts((items) => items.filter((item) => item.id !== product.id))
                          }
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <p>
              Showing <strong>{visible.length}</strong> of <strong>{products.length}</strong>{" "}
              products
            </p>
            <div>
              <button type="button" disabled>Previous</button>
              <button type="button">Next</button>
            </div>
          </div>
        </section>
      </main>
      {editing !== undefined && (
        <ProductModal product={editing} onClose={() => setEditing(undefined)} onSave={save} />
      )}
    </>
  );
}