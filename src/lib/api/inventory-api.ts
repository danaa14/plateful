import type { InventoryItem, WasteEntry } from "@/types";
import { getInventoryItems, upsertInventoryItems, updateInventoryItem } from "@/lib/storage/repositories/inventory-repository";
import { updateWorkspace } from "@/lib/storage/db";

export async function getInventory(params: { businessId: string; locationId: string }) {
  return getInventoryItems(params);
}

export async function addInventoryItem(item: InventoryItem) {
  await upsertInventoryItems([item]);
}

export async function saveInventoryItem(item: InventoryItem) {
  return updateInventoryItem(item);
}

export async function adjustStock(params: { itemId: string; businessId: string; locationId: string; quantityChange: number; reason: string }) {
  const items = await getInventoryItems({ businessId: params.businessId, locationId: params.locationId });
  const item = items.find((i) => i.id === params.itemId);
  if (!item) return;
  const nextStock = Math.max(0, item.currentStock + params.quantityChange);
  await updateInventoryItem({
    ...item,
    currentStock: nextStock,
    status: nextStock <= 0 ? "Out of stock" : nextStock <= item.reorderPoint ? "Low stock" : "OK",
    lastCountedAt: new Date().toISOString(),
  });
}

export async function recordWaste(params: { businessId: string; locationId: string; inventoryItemId: string; quantity: number; reason: string }) {
  const items = await getInventoryItems({ businessId: params.businessId, locationId: params.locationId });
  const item = items.find((i) => i.id === params.inventoryItemId);
  if (!item) return;
  const quantity = Math.max(0, params.quantity);
  const waste: WasteEntry = {
    id: `waste-${Date.now()}`,
    businessId: params.businessId,
    locationId: params.locationId,
    inventoryItemId: item.id,
    reason: params.reason,
    quantity,
    cost: quantity * item.costPerUnit,
    createdAt: new Date().toISOString(),
  };

  await updateInventoryItem({
    ...item,
    currentStock: Math.max(0, item.currentStock - quantity),
    status: item.currentStock - quantity <= 0 ? "Out of stock" : item.currentStock - quantity <= item.reorderPoint ? "Low stock" : "OK",
  });

  await updateWorkspace((prev) => ({ ...prev, wasteEntries: [waste, ...prev.wasteEntries] }));
}
