import { fetchPrivateData } from "./standalone.service";
import type { BusinessIntelligenceData } from "../types/business-intelligence";
import { parseBusinessIntelligence } from "./business-intelligence.validator";

export type BusinessIntelligenceLoader = () => Promise<unknown>;

export async function getBusinessIntelligence(
  loader: BusinessIntelligenceLoader
): Promise<BusinessIntelligenceData> {
  const payload = await loader();
  return parseBusinessIntelligence(payload);
}

export async function getSnapshotBusinessIntelligence(): Promise<BusinessIntelligenceData> {
  return getBusinessIntelligence(async () => {
    const isApi = import.meta.env.VITE_DATA_SOURCE === "api";
    const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
    const url = isApi ? `${baseUrl}/api/v1/ds/bi` : "/__kalerose/bi";

    const response = await (isApi
      ? fetch(url, { cache: "no-store", headers: { Accept: "application/json" } })
      : fetchPrivateData(url, {
          cache: "no-store",
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        }));

    if (!response.ok) {
      throw new Error(`Data analisis gagal dimuat. Kode HTTP ${response.status}`);
    }

    const payload: unknown = await response.json();
    return payload;
  });
}