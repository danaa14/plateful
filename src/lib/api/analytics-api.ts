import { getSales } from "@/lib/storage/repositories/sales-repository";
import { loadWorkspace } from "@/lib/storage/db";

export async function getAnalyticsData(params: { businessId: string; locationId?: string }) {
  const salesHistory = await getSales(params);
  const db = await loadWorkspace();
  const wasteEntries = db.wasteEntries.filter((w) => w.businessId === params.businessId && (!params.locationId || w.locationId === params.locationId));
  const revenue = salesHistory.reduce((sum, row) => sum + row.revenue, 0);
  const orders = new Set(salesHistory.map((s) => `${s.date}-${s.menuItemId}`)).size;
  return {
    salesHistory,
    wasteEntries,
    summary: {
      revenue,
      orders,
      averageOrderValue: orders ? revenue / orders : 0,
      wasteCost: wasteEntries.reduce((sum, row) => sum + row.cost, 0),
    },
  };
}
