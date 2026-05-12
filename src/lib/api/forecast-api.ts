import { getForecastData, saveForecastRun } from "@/lib/storage/repositories/forecast-repository";
import { getSales } from "@/lib/storage/repositories/sales-repository";
import { getMenuItems } from "@/lib/storage/repositories/menu-repository";
import { getRecipes } from "@/lib/storage/repositories/recipe-repository";
import { getInventoryItems } from "@/lib/storage/repositories/inventory-repository";
import { generateForecastRun } from "@/lib/forecasting/forecast-engine";

export async function getForecastOverview(params: { businessId: string; locationId: string }) {
  const data = await getForecastData({ businessId: params.businessId, locationId: params.locationId });
  const accuracyHistory = Array.from({ length: 30 }).map((_, i) => ({ day: i + 1, accuracy: 70 + (i % 8) * 2.5, mape: 18 - (i % 6) * 1.2 }));
  return { items: data.items, accuracyHistory };
}

export async function runForecast(params: { businessId: string; locationId: string; horizonDays: number }) {
  const [sales, menu, recipes, inventory] = await Promise.all([
    getSales({ businessId: params.businessId, locationId: params.locationId }),
    getMenuItems({ businessId: params.businessId, locationId: params.locationId }),
    getRecipes({ businessId: params.businessId, locationId: params.locationId }),
    getInventoryItems({ businessId: params.businessId, locationId: params.locationId }),
  ]);
  const generated = generateForecastRun({
    businessId: params.businessId,
    locationId: params.locationId,
    horizonDays: params.horizonDays,
    sales,
    menu,
    recipes,
    inventory,
  });
  await saveForecastRun(generated.run, generated.forecastItems);
  return generated;
}
