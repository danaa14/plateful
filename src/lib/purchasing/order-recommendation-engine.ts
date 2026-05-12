import type { InventoryItem, Supplier } from "@/types";
import { calculateRecommendedOrderQuantity } from "@/lib/purchasing/purchasing-utils";

export type OrderRecommendation = {
  id: string;
  inventoryItemId: string;
  supplierId?: string;
  recommendedQuantity: number;
  risk: "Critical" | "Warning" | "Normal";
  explanation: string;
};

function roundToPack(quantity: number, packSize: number) {
  if (!packSize || packSize <= 0) return quantity;
  return Math.ceil(quantity / packSize) * packSize;
}

export function generateOrderRecommendations(params: {
  ingredientNeeds: Array<{ ingredientId: string; quantity: number; currentStock: number; safetyStock: number; supplierId?: string }>;
  inventory: InventoryItem[];
  suppliers: Supplier[];
}) {
  return params.ingredientNeeds.map((need) => {
    const item = params.inventory.find((i) => i.id === need.ingredientId);
    const supplier = params.suppliers.find((s) => s.id === need.supplierId);
    const raw = calculateRecommendedOrderQuantity({
      forecastedUsageUntilNextDelivery: need.quantity,
      safetyStock: need.safetyStock,
      currentStock: need.currentStock,
      incomingStock: 0,
    });
    const leadTimeFactor = supplier?.leadTimeDays ?? 1;
    const adjusted = roundToPack(raw * Math.max(1, leadTimeFactor / 2), 1);
    const risk: OrderRecommendation["risk"] = need.currentStock < need.quantity ? "Critical" : need.currentStock < need.quantity + need.safetyStock ? "Warning" : "Normal";

    return {
      id: `rec-${need.ingredientId}`,
      inventoryItemId: need.ingredientId,
      supplierId: need.supplierId,
      recommendedQuantity: adjusted,
      risk,
      explanation: `Current stock is ${need.currentStock} ${item?.unit ?? ""}. Forecasted usage before next delivery is ${need.quantity.toFixed(2)} ${item?.unit ?? ""}. Safety stock is ${need.safetyStock}. Recommended order is ${adjusted.toFixed(2)} ${item?.unit ?? ""}.`,
    };
  });
}
