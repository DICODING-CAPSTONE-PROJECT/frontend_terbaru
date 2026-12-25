import { normalizeManualAvailability } from "./catalog-business";

type JsonObject = Record<string, unknown>;

export class BackendApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

function invalid(): never {
  throw new BackendApiError(
    "Maaf, ada kendala saat membaca data dari server. Silakan muat ulang halaman atau coba beberapa saat lagi."
  );
}

function object(value: unknown): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return invalid();
  return value as JsonObject;
}

function text(value: unknown): string {
  return typeof value === "string" && value.trim() ? value : invalid();
}

function count(value: unknown): number {
  const number = typeof value === "string" && /^[0-9]+$/.test(value) ? Number(value) : value;
  return typeof number === "number" && Number.isSafeInteger(number) && number >= 0 ? number : invalid();
}

function list<T>(value: unknown, parse: (item: JsonObject) => T): T[] {
  return Array.isArray(value) ? value.map(item => parse(object(item))) : invalid();
}

function month(value: unknown): string {
  const key = text(value);
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(key) ? key : invalid();
}

export function apiBase() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (!configured) {
    throw new BackendApiError(
      "Alamat server Kalerose belum diatur. Hubungi pengelola website untuk membantu pengecekan."
    );
  }
  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new BackendApiError(
      "Alamat server Kalerose belum benar. Hubungi pengelola website untuk membantu pengecekan."
    );
  }
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(url.protocol === "http:" && loopback))
    || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new BackendApiError(
      "Pengaturan koneksi server belum aman atau belum sesuai. Hubungi pengelola website."
    );
  }
  return url.origin;
}

export function getStoredBackendToken(): string | undefined {
  try {
    const raw = sessionStorage.getItem("kalerose_backend_session");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { token?: unknown };
    return typeof parsed.token === "string" ? parsed.token : undefined;
  } catch {
    return undefined;
  }
}

export async function request(
  path: string,
  options: { method?: "GET" | "POST" | "PUT" | "DELETE"; token?: string; body?: JsonObject; signal?: AbortSignal } = {}
) {
  const base = apiBase();
  const timeout = AbortSignal.timeout(10_000);
  const method = options.method ?? (options.body ? "POST" : "GET");
  const token = options.token ?? getStoredBackendToken();

  let response: Response;
  try {
    response = await fetch(base + "/api/v1" + path, {
      method,
      headers: {
        Accept: "application/json",
        ...(options.body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new BackendApiError(
      timeout.aborted
        ? "Koneksi ke server terlalu lama. Pastikan internet Anda lancar, lalu coba lagi."
        : "Tidak dapat terhubung ke server Kalerose. Periksa koneksi internet Anda atau coba beberapa saat lagi."
    );
  }
  if (response.status === 401) {
    const isLogin = path === "/auth/login";
    throw new BackendApiError(
      isLogin
        ? "Email atau kata sandi yang Anda masukkan salah. Silakan cek kembali huruf besar/kecilnya. Jika lupa kata sandi, hubungi Super Admin atau pemilik toko."
        : "Sesi masuk Anda sudah berakhir demi keamanan. Silakan masuk kembali.",
      401
    );
  }
  if (response.status === 403) {
    throw new BackendApiError(
      "Akun Anda tidak memiliki akses untuk halaman ini. Jika merasa seharusnya bisa mengakses, hubungi Super Admin.",
      403
    );
  }
  if (response.status === 429) {
    throw new BackendApiError(
      "Terlalu banyak percobaan dalam waktu singkat. Mohon tunggu sebentar lalu coba lagi.",
      429
    );
  }
  if (!response.ok) {
    throw new BackendApiError(
      response.status >= 500
        ? "Sistem sedang mengalami gangguan sementara. Silakan tunggu sebentar dan coba lagi."
        : "Permintaan belum berhasil diproses. Periksa kembali data yang Anda isi lalu coba lagi.",
      response.status
    );
  }
  if (!response.headers.get("content-type")?.includes("application/json")) return invalid();
  const body = object(await response.json().catch(invalid));
  return body.status === "success" && Object.hasOwn(body, "data") ? body.data : invalid();
}

export interface BackendSession {
  token: string;
  user: { name: string; role: "admin" | "superadmin" };
}

export async function loginBackend(email: string, password: string, signal: AbortSignal): Promise<BackendSession> {
  const data = object(await request("/auth/login", { body: { email, password }, signal }));
  const user = object(data.user);
  if (user.role !== "admin" && user.role !== "superadmin") return invalid();
  return { token: text(data.token), user: { name: text(user.name), role: user.role } };
}

export async function operationalSummary(token: string, signal: AbortSignal) {
  const data = object(await request("/dashboard/summary", { token, signal }));
  return { orders: count(data.totalOrders), amount: count(data.totalRevenue), average: count(data.averageOrderValue) };
}

export async function operationalMonthly(token: string, signal: AbortSignal) {
  return list(await request("/dashboard/revenue/monthly", { token, signal }), data => ({
    month: month(data.month), orders: count(data.total_orders), amount: count(data.total_revenue),
    shipping: count(data.total_shipping_fee),
  }));
}

export async function operationalQuality(token: string, signal: AbortSignal) {
  const data = object(await request("/dashboard/data-quality", { token, signal }));
  const orders = object(data.orders_summary);
  return {
    orders: count(orders.total_orders), historical: count(orders.historical_orders),
    live: count(orders.live_orders), undated: count(orders.orders_without_date),
  };
}

export async function operationalProducts(_token: string, signal: AbortSignal) {
  return list(await request("/products", { signal }), data => {
    const rawStatus = data.stock_status ?? data.availability_status;
    const mappedStatus = rawStatus === "Sold Out Today" ? "sold_out" : rawStatus === "Available" ? "available" : rawStatus;
    return {
      id: text(data.id),
      name: text(data.name),
      price: data.price == null ? 0 : count(data.price),
      stock: data.stock == null ? null : count(data.stock),
      availability: normalizeManualAvailability(mappedStatus),
    };
  });
}