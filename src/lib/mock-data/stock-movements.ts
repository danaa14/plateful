import type { StockMovement } from "@/types";
import { inventoryItems } from "@/lib/mock-data/inventory-items";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const types: StockMovement["type"][] = [
  "sale_deduction",
  "purchase_received",
  "manual_adjustment",
  "waste",
  "spoilage",
  "staff_meal",
  "theft_loss",
  "transfer_in",
  "transfer_out",
  "count_correction",
  "recipe_manufacture",
  "import_correction",
];

export const stockMovements: StockMovement[] = Array.from({ length: 150 }).map((_, i) => {
  const item = inventoryItems[i % inventoryItems.length];
  const before = 20 + (i % 10);
  const change = i % 2 ? 3 : -2;
  return {
    id: `sm-${i + 1}`,
    businessId: DEMO_BUSINESS_ID,
    locationId: item.locationId,
    inventoryItemId: item.id,
    type: types[i % types.length],
    quantityChange: change,
    unit: item.unit,
    beforeQuantity: before,
    afterQuantity: before + change,
    reason: "Operational stock update",
    createdBy: "user-1",
    createdAt: new Date(Date.now() - i * 3600_000).toISOString(),
  };
});
