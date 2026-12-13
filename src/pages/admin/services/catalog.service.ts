import { fetchPrivateData } from "./standalone.service";
import type { CatalogData } from "../types/catalog";
import { validateCatalog } from "./catalog.validator";

function getCatalogEndpoint() {
  if (import.meta.env.VITE_DATA_SOURCE === "api") {
    const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
    return `${baseUrl}/api/v1/ds/catalog`;
  }
  return "/__kalerose/catalog";
}

export interface CatalogProvider {
  load(signal: AbortSignal): Promise<CatalogData>;
}

export const snapshotCatalogProvider: CatalogProvider = {
  async load(signal) {
    const isApi = import.meta.env.VITE_DATA_SOURCE === "api";
    const endpoint = getCatalogEndpoint();

    const response = await (isApi
      ? fetch(endpoint, { signal, cache: "no-store", headers: { Accept: "application/json" } })
      : fetchPrivateData(endpoint, { signal, cache: "no-store" }));

    if (response.status === 404) throw new Error("Snapshot katalog belum tersedia. Hubungi pengelola data.");
    if (!response.ok) throw new Error("Katalog gagal dimuat. Periksa snapshot dan coba lagi.");
    const data: unknown = await response.json();
    if (!validateCatalog(data)) throw new Error("Format data katalog tidak valid.");
    return data;
  },
};

export function catalogImageUrl(rawPath: string) {
  if (!rawPath || typeof rawPath !== "string") return undefined;
  const trimmed = rawPath.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const endpoint = getCatalogEndpoint();
  // Hilangkan awalan slash atau prefix /api/v1/ds/catalog/images/ atau images/
  const cleaned = trimmed
    .replace(/^\/?(?:api\/v1\/ds\/catalog\/images\/|__kalerose\/catalog\/images\/|images\/)/, "")
    .replace(/^\/+/, "");

  if (!cleaned || cleaned.includes("..")) return undefined;
  return `${endpoint}/images/${cleaned}`;
}