import type { InventoryItem } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const categories = ["Meat", "Vegetables", "Dairy", "Bakery", "Dry goods", "Beverages", "Spices", "Packaging"];
const units = ["kg", "l", "pcs", "g"];

export const inventoryItems: InventoryItem[] = Array.from({ length: 80 }).map((_, i) => {
  const currentStock = 5 + (i % 17);
  const reorder = 8 + (i % 9);
  const status: InventoryItem["status"] = currentStock <= 2 ? "Out of stock" : currentStock < reorder ? "Low stock" : currentStock > reorder * 2 ? "Overstock" : "OK";
  return {
    id: `inv-${i + 1}`,
    businessId: DEMO_BUSINESS_ID,
    locationId: i % 2 ? "loc-old-town-cafe" : "loc-central-kitchen",
    name: `${categories[i % categories.length]} Item ${i + 1}`,
    sku: `SKU-${1000 + i}`,
    category: categories[i % categories.length],
    unit: units[i % units.length],
    currentStock,
    minimumStock: 4,
    reorderPoint: reorder,
    safetyStock: 3,
    costPerUnit: 1.5 + (i % 11),
    supplierId: `sup-${(i % 10) + 1}`,
    storageLocationId: i % 2 ? "store-bar" : "store-kitchen",
    status,
    lastCountedAt: new Date(Date.now() - i * 86_400_000).toISOString(),
  };
});
