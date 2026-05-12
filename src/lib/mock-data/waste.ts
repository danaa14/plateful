import type { WasteEntry } from "@/types";
import { inventoryItems } from "@/lib/mock-data/inventory-items";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

export const wasteEntries: WasteEntry[] = Array.from({ length: 10 }).map((_, i) => {
  const item = inventoryItems[i + 4];
  return {
    id: `waste-${i + 1}`,
    businessId: DEMO_BUSINESS_ID,
    locationId: item.locationId,
    inventoryItemId: item.id,
    reason: ["Spoilage", "Expired", "Prep overproduction", "Damage"][i % 4],
    quantity: 1 + i * 0.4,
    cost: Number(((1 + i * 0.4) * item.costPerUnit).toFixed(2)),
    createdAt: new Date(Date.now() - i * 86_400_000).toISOString(),
  };
});
