import type { InventoryItem, StockMovement, StockMovementType } from "@/types";

export function calculateStockStatus(item: InventoryItem): InventoryItem["status"] {
  if (item.currentStock <= 0) return "Out of stock";
  if (item.currentStock < item.reorderPoint) return "Low stock";
  if (item.currentStock > item.reorderPoint * 2) return "Overstock";
  return "OK";
}

export function calculateDaysRemaining(currentStock: number, dailyUsage: number) {
  if (dailyUsage <= 0) return 999;
  return Number((currentStock / dailyUsage).toFixed(1));
}

export function createStockMovement(params: {
  businessId: string;
  locationId: string;
  inventoryItemId: string;
  beforeQuantity: number;
  quantityChange: number;
  unit: string;
  type: StockMovementType;
  reason: string;
  createdBy: string;
}): StockMovement {
  return {
    id: `sm-${Date.now()}`,
    businessId: params.businessId,
    locationId: params.locationId,
    inventoryItemId: params.inventoryItemId,
    type: params.type,
    quantityChange: params.quantityChange,
    unit: params.unit,
    beforeQuantity: params.beforeQuantity,
    afterQuantity: params.beforeQuantity + params.quantityChange,
    reason: params.reason,
    createdBy: params.createdBy,
    createdAt: new Date().toISOString(),
  };
}

export function applyStockAdjustment(item: InventoryItem, quantityChange: number): InventoryItem {
  const next = { ...item, currentStock: Math.max(0, item.currentStock + quantityChange) };
  next.status = calculateStockStatus(next);
  return next;
}

export function calculateInventoryValue(items: InventoryItem[]) {
  return items.reduce((sum, it) => sum + it.currentStock * it.costPerUnit, 0);
}

export function calculateStockVariance(expected: number, actual: number) {
  return Number((actual - expected).toFixed(2));
}
