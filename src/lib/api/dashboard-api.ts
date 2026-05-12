import { getInventoryItems } from "@/lib/storage/repositories/inventory-repository";
import { getOrders } from "@/lib/storage/repositories/order-repository";
import { getForecastData } from "@/lib/storage/repositories/forecast-repository";
import { loadWorkspace } from "@/lib/storage/db";
import { getSales } from "@/lib/storage/repositories/sales-repository";

export async function getDashboardData(params: { businessId: string; locationId: string }) {
  const inventory = await getInventoryItems({ businessId: params.businessId, locationId: params.locationId });
  const orders = await getOrders({ businessId: params.businessId, locationId: params.locationId });
  const { items: forecastItems } = await getForecastData({ businessId: params.businessId, locationId: params.locationId });
  const sales = await getSales({ businessId: params.businessId, locationId: params.locationId });
  const db = await loadWorkspace();
  const waste = db.wasteEntries.filter((w) => w.businessId === params.businessId && w.locationId === params.locationId);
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
    },
    inventory,
    orders,
    forecastItems,
    waste,
  };
}
