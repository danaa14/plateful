import { addDays } from "date-fns";
import type { PurchaseOrder } from "@/types";
import { suppliers } from "@/lib/mock-data/suppliers";
import { inventoryItems } from "@/lib/mock-data/inventory-items";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const statuses: PurchaseOrder["status"][] = ["Draft", "Pending approval", "Approved", "Sent", "Partially received", "Received", "Cancelled"];

export const purchaseOrders: PurchaseOrder[] = Array.from({ length: 15 }).map((_, i) => {
  const supplier = suppliers[i % suppliers.length];
  const items = Array.from({ length: 4 }).map((__, j) => {
    const inv = inventoryItems[(i * 4 + j) % inventoryItems.length];
    const qty = 4 + j * 2;
    return {
      id: `poi-${i}-${j}`,
      purchaseOrderId: `po-${i + 1}`,
      inventoryItemId: inv.id,
      recommendedQuantity: qty,
      adjustedQuantity: qty + (j % 2),
      unit: inv.unit,
      unitPrice: inv.costPerUnit,
      reason: "Forecasted usage before next delivery",
    };
  });
  const subtotal = items.reduce((sum, it) => sum + it.adjustedQuantity * it.unitPrice, 0);
  return {
    id: `po-${i + 1}`,
    number: `PO-${1040 + i}`,
    businessId: DEMO_BUSINESS_ID,
    locationId: i % 2 ? "loc-old-town-cafe" : "loc-central-kitchen",
    supplierId: supplier.id,
    status: statuses[i % statuses.length],
    deliveryDate: addDays(new Date(), i % 6).toISOString(),
    subtotal: Number(subtotal.toFixed(2)),
    notes: "Generated from Plateful recommendation.",
    createdBy: "user-1",
    approvedBy: i % 3 ? "user-2" : undefined,
    createdAt: new Date(Date.now() - i * 86_400_000).toISOString(),
    items,
  };
});
