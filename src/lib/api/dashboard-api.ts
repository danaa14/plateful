import { getInventoryItems } from "@/lib/storage/repositories/inventory-repository";
import { getOrders } from "@/lib/storage/repositories/order-repository";
import { getForecastData } from "@/lib/storage/repositories/forecast-repository";
import { loadWorkspace } from "@/lib/storage/db";
import { getSales } from "@/lib/storage/repositories/sales-repository";
import { buildRestaurantIntelligence } from "@/lib/operating-intelligence/restaurant-intelligence";

export async function getDashboardData(params: { businessId: string; locationId: string }) {
  const inventory = await getInventoryItems({ businessId: params.businessId, locationId: params.locationId });
  const orders = await getOrders({ businessId: params.businessId, locationId: params.locationId });
  const { items: forecastItems } = await getForecastData({ businessId: params.businessId, locationId: params.locationId });
  const sales = await getSales({ businessId: params.businessId, locationId: params.locationId });
  const db = await loadWorkspace();
  const waste = db.wasteEntries.filter((w) => w.businessId === params.businessId && w.locationId === params.locationId);
  const menuItems = db.menuItems.filter((m) => m.businessId === params.businessId && m.locationId === params.locationId);
  const intelligence = buildRestaurantIntelligence({ sales, menuItems, inventory, wasteEntries: waste, purchaseOrders: orders });
  const forecastRevenue = forecastItems.filter((f) => f.type === "sales").reduce((s, f) => s + f.forecastQuantity, 0);
  const confidenceItems = forecastItems.filter((f) => f.type !== "sales");
  const avgConfidence = confidenceItems.length ? confidenceItems.reduce((sum, item) => sum + item.confidence, 0) / confidenceItems.length : 0;
  return {
    metrics: {
      forecastRevenue,
      confidence: Number(avgConfidence.toFixed(1)),
      stockRisk: inventory.filter((i) => i.status === "Low stock" || i.status === "Out of stock").length,
      openPO: orders.filter((o) => ["Draft", "Pending approval", "Approved", "Sent", "Partially received"].includes(o.status)).length,
      wasteValue: waste.reduce((s, w) => s + w.cost, 0),
      recentRevenue: sales.reduce((sum, row) => sum + row.revenue, 0),
      todayRevenue: intelligence.daily.at(-1)?.revenue ?? 0,
      activeOrders: intelligence.liveOps.activeOrders,
      kitchenLoad: intelligence.daily.at(-1)?.kitchenLoad ?? 0,
      avgPrepMinutes: intelligence.summary.avgPrepMinutes,
      operatingMargin: intelligence.summary.operatingMargin,
    },
    inventory,
    orders,
    forecastItems,
    waste,
    intelligence,
  };
}
