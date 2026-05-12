import { getSales } from "@/lib/storage/repositories/sales-repository";
import { loadWorkspace } from "@/lib/storage/db";
import { buildRestaurantIntelligence } from "@/lib/operating-intelligence/restaurant-intelligence";

export async function getAnalyticsData(params: { businessId: string; locationId?: string }) {
  const salesHistory = await getSales(params);
  const db = await loadWorkspace();
  const wasteEntries = db.wasteEntries.filter((w) => w.businessId === params.businessId && (!params.locationId || w.locationId === params.locationId));
  const menuItems = db.menuItems.filter((m) => m.businessId === params.businessId && (!params.locationId || m.locationId === params.locationId));
  const inventory = db.inventory.filter((i) => i.businessId === params.businessId && (!params.locationId || i.locationId === params.locationId));
  const purchaseOrders = db.purchaseOrders.filter((o) => o.businessId === params.businessId && (!params.locationId || o.locationId === params.locationId));
  const intelligence = buildRestaurantIntelligence({ sales: salesHistory, menuItems, inventory, wasteEntries, purchaseOrders });
  return {
    salesHistory,
    wasteEntries,
    ...intelligence,
  };
}
