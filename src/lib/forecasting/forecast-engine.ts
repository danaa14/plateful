import { addDays, formatISO } from "date-fns";
import type { ForecastItem, ForecastRun, InventoryItem, MenuItem, Recipe, SalesHistoryRow } from "@/types";

export function calculateWeekdayFactors(sales: SalesHistoryRow[]) {
  const weekdayGroups: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  sales.forEach((s) => {
    const day = new Date(s.date).getDay();
    weekdayGroups[day].push(s.quantity);
  });
  const globalAvg = sales.reduce((sum, s) => sum + s.quantity, 0) / Math.max(1, sales.length);
  return Object.fromEntries(Object.entries(weekdayGroups).map(([day, values]) => [day, (values.reduce((a, b) => a + b, 0) / Math.max(1, values.length)) / Math.max(1, globalAvg)]));
}

export function calculateRecentTrend(sales: SalesHistoryRow[]) {
  const sorted = [...sales].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const recent = sorted.slice(-14);
  const previous = sorted.slice(-28, -14);
  const recentAvg = recent.reduce((s, r) => s + r.quantity, 0) / Math.max(1, recent.length);
  const prevAvg = previous.reduce((s, r) => s + r.quantity, 0) / Math.max(1, previous.length);
  if (!prevAvg) return 1;
  return Math.min(1.3, Math.max(0.7, recentAvg / prevAvg));
}

export function calculateConfidence(history: SalesHistoryRow[]) {
  const len = history.length;
  const quantities = history.map((h) => h.quantity);
  const mean = quantities.reduce((a, b) => a + b, 0) / Math.max(1, len);
  const variance = quantities.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, len);
  let score = len >= 90 ? 92 : len >= 45 ? 78 : len >= 14 ? 58 : 38;
  if (variance > mean * 2) score -= 10;
  return Math.max(30, Math.min(100, Math.round(score)));
}

export function generateMenuItemForecast(sales: SalesHistoryRow[], horizonDays: number): ForecastItem[] {
  const byItem = sales.reduce<Record<string, SalesHistoryRow[]>>((acc, row) => {
    acc[row.menuItemId] ??= [];
    acc[row.menuItemId].push(row);
    return acc;
  }, {});

  const items: ForecastItem[] = [];
  Object.entries(byItem).forEach(([menuItemId, history]) => {
    const weekdayFactors = calculateWeekdayFactors(history);
    const trend = calculateRecentTrend(history);
    const avg = history.reduce((sum, h) => sum + h.quantity, 0) / Math.max(1, history.length);
    const confidence = calculateConfidence(history);

    for (let i = 0; i < horizonDays; i += 1) {
      const date = addDays(new Date(), i + 1);
      const day = date.getDay();
      const qty = Math.max(0, avg * (weekdayFactors[day] ?? 1) * trend);
      items.push({
        id: `fc-${menuItemId}-${i}`,
        forecastRunId: "",
        type: "menu_item",
        entityId: menuItemId,
        date: formatISO(date, { representation: "date" }),
        forecastQuantity: Number(qty.toFixed(2)),
        lowerBound: Number((qty * 0.8).toFixed(2)),
        upperBound: Number((qty * 1.2).toFixed(2)),
        confidence,
        explanation: `Forecast is based on ${history.length} days of history, weekday demand, and ${Math.round((trend - 1) * 100)}% recent trend.`,
      });
    }
  });
  return items;
}

export function convertForecastToIngredientNeeds(menuForecast: ForecastItem[], recipes: Recipe[], inventory: InventoryItem[]) {
  const recipeByMenu = new Map(recipes.map((r) => [r.menuItemId, r]));
  const inventoryById = new Map(inventory.map((i) => [i.id, i]));
  const needed: Record<string, { ingredientId: string; quantity: number }> = {};

  menuForecast.forEach((item) => {
    const recipe = recipeByMenu.get(item.entityId);
    if (!recipe) return;
    recipe.ingredients.forEach((ing) => {
      const key = ing.inventoryItemId;
      const qty = item.forecastQuantity * ing.quantity * (1 + ing.wastePercentage / 100);
      needed[key] = needed[key] || { ingredientId: key, quantity: 0 };
      needed[key].quantity += qty;
    });
  });

  return Object.values(needed).map((n) => ({
    ...n,
    currentStock: inventoryById.get(n.ingredientId)?.currentStock ?? 0,
    safetyStock: inventoryById.get(n.ingredientId)?.safetyStock ?? 0,
    supplierId: inventoryById.get(n.ingredientId)?.supplierId,
  }));
}

export function generateDailySalesForecast(menuForecast: ForecastItem[], menu: MenuItem[]) {
  const priceByMenu = new Map(menu.map((m) => [m.id, m.sellingPrice]));
  const byDate = menuForecast.reduce<Record<string, number>>((acc, item) => {
    const price = priceByMenu.get(item.entityId) ?? 0;
    acc[item.date] = (acc[item.date] ?? 0) + item.forecastQuantity * price;
    return acc;
  }, {});
  return Object.entries(byDate).map(([date, revenue], idx) => ({
    id: `fc-sales-${idx}`,
    forecastRunId: "",
    type: "sales" as const,
    entityId: "revenue",
    date,
    forecastQuantity: Number(revenue.toFixed(2)),
    lowerBound: Number((revenue * 0.8).toFixed(2)),
    upperBound: Number((revenue * 1.2).toFixed(2)),
    confidence: 75,
    explanation: "Revenue derived from item forecast x average item prices.",
  }));
}

export function generateForecastRun(params: {
  businessId: string;
  locationId: string;
  horizonDays: number;
  sales: SalesHistoryRow[];
  menu: MenuItem[];
  recipes: Recipe[];
  inventory: InventoryItem[];
}): { run: ForecastRun; forecastItems: ForecastItem[]; ingredientNeeds: ReturnType<typeof convertForecastToIngredientNeeds> } {
  const run: ForecastRun = {
    id: `run-${Date.now()}`,
    businessId: params.businessId,
    locationId: params.locationId,
    horizonDays: params.horizonDays,
    createdAt: new Date().toISOString(),
  };
  const menuForecast = generateMenuItemForecast(params.sales, params.horizonDays).map((item) => ({ ...item, forecastRunId: run.id }));
  const salesForecast = generateDailySalesForecast(menuForecast, params.menu).map((item) => ({ ...item, forecastRunId: run.id }));
  const ingredientNeeds = convertForecastToIngredientNeeds(menuForecast, params.recipes, params.inventory);
  return { run, forecastItems: [...salesForecast, ...menuForecast], ingredientNeeds };
}
