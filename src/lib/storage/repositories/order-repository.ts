import type { PurchaseOrder } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getOrders(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return db.purchaseOrders.filter((o) => o.businessId === params.businessId && (!params.locationId || o.locationId === params.locationId));
}

export async function upsertOrders(orders: PurchaseOrder[]) {
  await updateWorkspace((prev) => {
    const map = new Map(prev.purchaseOrders.map((o) => [o.id, o]));
    orders.forEach((o) => map.set(o.id, o));
    return { ...prev, purchaseOrders: Array.from(map.values()) };
  });
}
