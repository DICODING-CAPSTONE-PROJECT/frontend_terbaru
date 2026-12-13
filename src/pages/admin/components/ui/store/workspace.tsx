import { useCallback, useEffect, useState } from "react";
import { createFixture } from "./fixture";
import { Pos } from "./pos";
import { ProductManager } from "./products";
import { History } from "./history";
import { StoreAnalytics } from "./analytics";
import {
  categories,
  type Draft,
  type Item,
  type Method,
  type Order,
  type Product,
  type Quote,
} from "./model";
import { apiBase, request } from "@/services/backend-api.service";

type BackendProductRow = {
  id: string;
  sku?: string | null;
  name: string;
  category?: string | null;
  occasion?: string | null;
  price?: number | null;
  stock?: number | null;
  stock_status?: string | null;
  description?: string | null;
  image_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

type BackendOrderRow = {
  id: string;
  customer_name?: string | null;
  whatsapp?: string | null;
  is_consent_given?: boolean | null;
  consent_timestamp?: string | null;
  order_date?: string | null;
  shipping_fee?: number | null;
  total_price?: number | null;
  status?: string | null;
  payment_method?: string | null;
  payment_reference?: string | null;
  cancel_reason?: string | null;
  notes?: string | null;
  data_source?: string | null;
  created_at?: string | null;
  items?: Array<{
    id: string;
    product_id?: string | null;
    product_name_snapshot?: string | null;
    quantity: number;
    price_at_purchase: number;
  }>;
};

function mapCategory(raw?: string | null): Product["category"] {
  const match = categories.find((c) => c.toLowerCase() === String(raw ?? "").toLowerCase());
  return match ?? categories[0];
}

function mapPaymentMethod(raw?: string | null): Method {
  const val = String(raw ?? "").toLowerCase();
  if (val === "qris") return "QRIS";
  if (val === "transfer") return "Transfer";
  return "Tunai";
}

function resolveProductImage(rawUrl?: string | null): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://") || rawUrl.startsWith("data:")) {
    return rawUrl;
  }
  try {
    const clean = rawUrl.startsWith("/") ? rawUrl : `/api/v1/ds/catalog/images/${rawUrl}`;
    return `${apiBase()}${clean}`;
  } catch {
    return rawUrl;
  }
}

function toStoreProduct(row: BackendProductRow): Product {
  const now = new Date().toISOString();
  const hasFixedPrice = typeof row.price === "number" && row.price > 0;
  const resolvedImg = resolveProductImage(row.image_url);

  return {
    id: row.id,
    name: row.name,
    category: mapCategory(row.category),
    description: row.description ?? "",
    priceType: hasFixedPrice ? "fixed" : "adjustable",
    price: hasFixedPrice ? row.price! : null,
    priceNote: "",
    variants: [],
    images: resolvedImg ? [{ id: `${row.id}-img`, label: row.name, url: resolvedImg }] : [],
    available: row.stock_status !== "Sold Out Today",
    publication: "published",
    created: row.created_at ?? now,
    updated: row.updated_at ?? now,
  };
}

function toStoreOrder(row: BackendOrderRow): Order {
  const items: Item[] = (row.items ?? []).map((item) => ({
    productId: item.product_id ?? "manual",
    name: item.product_name_snapshot ?? "Pesanan Kalerose",
    category: categories[0],
    variant: "",
    quantity: item.quantity,
    unit: item.price_at_purchase,
    subtotal: item.quantity * item.price_at_purchase,
    reason: "",
    addOn: false,
  }));

  const shipping = Number(row.shipping_fee ?? 0);
  const total = Number(row.total_price ?? 0);
  const subtotal = Math.max(0, total - shipping);
  const normalizedStatus = String(row.status ?? "").toLowerCase();
  const isPaid = normalizedStatus !== "pending" && normalizedStatus !== "cancelled";

  return {
    id: row.id,
    key: row.id,
    admin: "Admin Kalerose",
    date: new Date(row.order_date ?? row.created_at ?? Date.now()).toLocaleDateString("en-CA", {
  timeZone: "Asia/Jakarta",
    }),
    customer: row.customer_name ?? "Pelanggan",
    contact: row.whatsapp ?? "",
    isConsentGiven: Boolean(row.is_consent_given),
    consentTimestamp: row.consent_timestamp ?? null,
    channel: row.data_source === "whatsapp" ? "WhatsApp" : "Toko",
    fulfillment: shipping > 0 ? "Kirim" : "Ambil sendiri",
    notes: row.notes ?? "",
    items,
    subtotal,
    addOns: 0,
    shipping,
    discount: 0,
    discountReason: "",
    total,
    method: mapPaymentMethod(row.payment_method),
    payment: isPaid ? "paid" : "pending",
    paymentReference: row.payment_reference ?? "",
    cash: isPaid ? total : 0,
    change: 0,
    status: normalizedStatus === "cancelled" ? "cancelled" : "active",
    cancelReason: row.cancel_reason ?? "",
    created: row.created_at ?? new Date().toISOString(),
  };
}

export default function StoreWorkspace({ page, route }: { page: string; route: string }) {
  const isApi = import.meta.env.VITE_DATA_SOURCE === "api";
  const [fixture] = useState(createFixture);
  const [fixtureState, setFixtureState] = useState(fixture.read);
  const [apiProducts, setApiProducts] = useState<Product[]>([]);
  const [apiOrders, setApiOrders] = useState<Order[]>([]);
  const [syncError, setSyncError] = useState("");

  const loadFromBackend = useCallback(async () => {
    if (!isApi) {
      setFixtureState(fixture.read());
      return;
    }
    try {
      setSyncError("");
      const [rawProducts, rawOrders] = await Promise.all([
        request("/products") as Promise<BackendProductRow[]>,
        request("/dashboard/orders?limit=200") as Promise<BackendOrderRow[]>,
      ]);
      setApiProducts(rawProducts.map(toStoreProduct));
      setApiOrders(rawOrders.map(toStoreOrder));
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : "Gagal memuat data operasional dari database.");
    }
  }, [isApi, fixture]);

  useEffect(() => {
    void loadFromBackend();
  }, [loadFromBackend]);

  if (!["pos", "transactions", "catalog", "overview", "reports", "quality"].includes(page)) {
    return null;
  }

  const products = isApi ? apiProducts : fixtureState.products;
  const orders = isApi ? apiOrders : fixtureState.orders;

  async function handleSaveProduct(product: Product) {
    if (!isApi) {
      fixture.saveProduct(product);
      setFixtureState(fixture.read());
      return;
    }

    const isUpdate = Boolean(product.id && apiProducts.some((p) => p.id === product.id));
    const imageUrl =
      product.images[0]?.url && !product.images[0].url.startsWith("data:")
        ? product.images[0].url
        : null;

    const payload = {
      sku: isUpdate ? product.id : `KLR-${Date.now().toString(36).toUpperCase()}`,
      name: product.name,
      category: product.category,
      occasion: "Umum",
      price: product.price ?? 0,
      stock: product.available ? 10 : 0,
      stock_status: product.available && product.publication !== "archived" ? "Available" : "Sold Out Today",
      tags: null,
      description: product.description || null,
      image_url: imageUrl,
    };

    if (isUpdate) {
      await request(`/products/${encodeURIComponent(product.id)}`, { method: "PUT", body: payload });
    } else {
      await request("/products", { method: "POST", body: payload });
    }
    await loadFromBackend();
  }

  async function handleSaveOrder(draft: Draft, key: string, quote: Quote): Promise<Order> {
    if (!isApi) {
      const order = fixture.saveOrder(draft, key, quote);
      setFixtureState(fixture.read());
      return order;
    }

    const itemSummary = quote.items.map((i) => `${i.name} x${i.quantity}`).join(", ");
    const orderType = quote.items.some(
      (i) => i.name.toLowerCase().includes("bouquet") || i.name.toLowerCase().includes("buket")
    )
      ? "Bouquet"
      : "Arrangement";

    const isConsentGiven = Boolean(draft.isConsentGiven);
    const consentTimestamp = isConsentGiven ? new Date().toISOString() : null;
    const backendStatus = draft.payment === "paid" ? "completed" : "pending";

    const created = (await request("/dashboard/sales", {
      method: "POST",
      body: {
        transaction_date: draft.date,
        customer_name: draft.customer.trim() || "Pelanggan Toko",
        whatsapp: draft.contact.trim() || null,
        is_consent_given: isConsentGiven,
        consent_timestamp: consentTimestamp,
        order_type: orderType,
        amount: Math.max(1, quote.total - draft.shipping),
        shipping_fee: draft.shipping,
        status: backendStatus,
        payment_method: draft.method,
        payment_reference: draft.paymentReference.trim() || null,
        notes: [itemSummary, draft.notes.trim()].filter(Boolean).join(" | ") || null,
        items: quote.items.map((item) => ({
          product_id: item.productId || null,
          product_name: item.variant ? `${item.name} (${item.variant})` : item.name,
          quantity: item.quantity,
          unit_price: item.unit,
        })),
      },
    })) as { id: string; total_price: number };

    await loadFromBackend();

    return {
      id: created.id,
      key,
      admin: "Admin Kalerose",
      date: draft.date,
      customer: draft.customer.trim() || "Pelanggan Toko",
      contact: draft.contact.trim(),
      isConsentGiven,
      consentTimestamp,
      channel: draft.channel,
      fulfillment: draft.fulfillment,
      notes: draft.notes,
      items: quote.items,
      subtotal: quote.subtotal,
      addOns: quote.addOns,
      shipping: draft.shipping,
      discount: draft.discount,
      discountReason: draft.discountReason,
      total: created.total_price,
      method: draft.method,
      payment: draft.payment,
      paymentReference: draft.paymentReference,
      cash: draft.cash,
      change: quote.change,
      status: "active",
      cancelReason: "",
      created: new Date().toISOString(),
    };
  }

  return (
    <div className="store-workspace">
      {!isApi && (
        <p className="store-banner" role="note">
          <strong>Simulasi lokal</strong> · Gunakan data rekaan. Perubahan hanya tersedia sampai halaman dimuat ulang atau Anda keluar.
        </p>
      )}
      {syncError && (
        <p role="alert" className="mb-3 text-sm text-[#702C3D]">
          {syncError}
        </p>
      )}

      {page === "catalog" && (
        <ProductManager
          key={route}
          products={products}
          startAdd={new URLSearchParams(route.split("?")[1]).get("action") === "add"}
          save={(product) => {
            void handleSaveProduct(product);
          }}
        />
      )}

      {page === "pos" && (
        <Pos
          products={products}
          save={
            ((draft: Draft, key: string, quote: Quote) => handleSaveOrder(draft, key, quote)) as unknown as (
              draft: Draft,
              key: string,
              quote: Quote
            ) => Order
          }
        />
      )}

      {page === "transactions" && (
        <History
          isApi={isApi}
          orders={orders}
          cancel={async (id, reason) => {
            if (!isApi) {
              fixture.cancel(id, reason);
              setFixtureState(fixture.read());
              return;
            }
            await request(`/dashboard/orders/${encodeURIComponent(id)}/status`, {
              method: "PUT",
              body: { status: "cancelled", cancel_reason: reason.trim() || null },
            });
            await loadFromBackend();
          }}
          pay={async (id, reference, cash) => {
            if (!isApi) {
              fixture.confirmPayment(id, reference, cash);
              setFixtureState(fixture.read());
              return;
            }
            await request(`/dashboard/orders/${encodeURIComponent(id)}/status`, {
              method: "PUT",
              body: {
                status: "completed",
                payment_reference:
                  reference.trim() || (Number.isFinite(cash) && cash > 0 ? `TUNAI-${cash}` : null),
              },
            });
            await loadFromBackend();
          }}
        />
      )}

      {(page === "overview" || page === "reports" || page === "quality") && (
        <StoreAnalytics
          key={page}
          view={page}
          state={{ ...fixtureState, products, orders }}
          refresh={() => {
            void loadFromBackend();
          }}
        />
      )}
    </div>
  );
}