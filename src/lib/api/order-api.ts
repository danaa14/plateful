import type { PurchaseOrder } from "@/types";
import { getOrders, upsertOrders } from "@/lib/storage/repositories/order-repository";
import { getInventoryItems, upsertInventoryItems } from "@/lib/storage/repositories/inventory-repository";

export async function getPurchaseOrders(params: { businessId: string; locationId: string }) {
  return getOrders(params);
}

export async function createPurchaseOrder(po: PurchaseOrder) {
  await upsertOrders([po]);
  return po;
}

export async function updatePurchaseOrderStatus(params: { orderId: string; businessId: string; locationId: string; status: PurchaseOrder["status"] }) {
  const orders = await getOrders({ businessId: params.businessId, locationId: params.locationId });
  const next = orders.map((order) => (order.id === params.orderId ? { ...order, status: params.status } : order));
  await upsertOrders(next);
}

export async function receivePurchaseOrder(params: {
  orderId: string;
  businessId: string;
  locationId: string;
  receivedItems: Array<{ inventoryItemId: string; quantity: number }>;
}) {
  const orders = await getOrders({ businessId: params.businessId, locationId: params.locationId });
  const target = orders.find((o) => o.id === params.orderId);
  if (!target) return;

  const inventory = await getInventoryItems({ businessId: params.businessId, locationId: params.locationId });
  const invMap = new Map(inventory.map((i) => [i.id, i]));
  params.receivedItems.forEach((entry) => {
    const item = invMap.get(entry.inventoryItemId);
    if (!item) return;
    const nextStock = item.currentStock + entry.quantity;
    invMap.set(entry.inventoryItemId, {
      ...item,
      currentStock: nextStock,
      status: nextStock <= 0 ? "Out of stock" : nextStock <= item.reorderPoint ? "Low stock" : "OK",
      lastCountedAt: new Date().toISOString(),
    });
  });

  await upsertInventoryItems(Array.from(invMap.values()));
  await upsertOrders(orders.map((o) => (o.id === target.id ? { ...o, status: "Received" } : o)));
}
