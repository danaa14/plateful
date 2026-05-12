import type { ForecastItem, ForecastRun } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getForecastData(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return {
    runs: db.forecastRuns.filter((r) => r.businessId === params.businessId && (!params.locationId || r.locationId === params.locationId)),
    items: db.forecastItems,
  };
}

export async function saveForecastRun(run: ForecastRun, items: ForecastItem[]) {
  await updateWorkspace((prev) => ({ ...prev, forecastRuns: [run, ...prev.forecastRuns], forecastItems: items }));
}
