import type { InventoryItem } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getInventoryItems(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return db.inventory.filter((i) => i.businessId === params.businessId && (!params.locationId || i.locationId === params.locationId));
}

export async function upsertInventoryItems(items: InventoryItem[]) {
  await updateWorkspace((prev) => {
    const byId = new Map(prev.inventory.map((i) => [i.id, i]));
    items.forEach((item) => byId.set(item.id, item));
    return { ...prev, inventory: Array.from(byId.values()) };
  });
}

export async function updateInventoryItem(item: InventoryItem) {
  await updateWorkspace((prev) => ({ ...prev, inventory: prev.inventory.map((i) => (i.id === item.id ? item : i)) }));
  return item;
}
