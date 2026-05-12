import type { PurchaseOrder, Supplier } from "@/types";

export function calculateRecommendedOrderQuantity(params: {
  forecastedUsageUntilNextDelivery: number;
  safetyStock: number;
  currentStock: number;
  incomingStock: number;
}) {
  const value = params.forecastedUsageUntilNextDelivery + params.safetyStock - params.currentStock - params.incomingStock;
  return Math.max(0, Number(value.toFixed(2)));
}

export function groupRecommendationsBySupplier<T extends { supplierId: string }>(rows: T[]) {
  return rows.reduce<Record<string, T[]>>((acc, row) => {
    acc[row.supplierId] = acc[row.supplierId] ?? [];
    acc[row.supplierId].push(row);
    return acc;
  }, {});
}

export function generatePurchaseOrderFromRecommendations(recommendations: Array<{ inventoryItemId: string; supplierId: string; quantity: number; unitPrice: number }>): Partial<PurchaseOrder>[] {
  const grouped = groupRecommendationsBySupplier(recommendations);
  return Object.entries(grouped).map(([supplierId, items], idx) => ({
    id: `generated-po-${idx + 1}`,
    supplierId,
    status: "Draft",
    number: `PO-GEN-${idx + 1}`,
    subtotal: items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  }));
}

export function calculateSupplierReliability(supplier: Supplier) {
  return supplier.reliability;
}

export function calculatePriceVariance(currentPrice: number, previousPrice: number) {
  if (!previousPrice) return 0;
  return ((currentPrice - previousPrice) / previousPrice) * 100;
}
