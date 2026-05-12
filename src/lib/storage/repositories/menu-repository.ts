import type { MenuItem } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getMenuItems(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return db.menuItems.filter((m) => m.businessId === params.businessId && (!params.locationId || m.locationId === params.locationId));
}

export async function upsertMenuItems(items: MenuItem[]) {
  await updateWorkspace((prev) => {
    const map = new Map(prev.menuItems.map((m) => [m.id, m]));
    items.forEach((m) => map.set(m.id, m));
    return { ...prev, menuItems: Array.from(map.values()) };
  });
}
