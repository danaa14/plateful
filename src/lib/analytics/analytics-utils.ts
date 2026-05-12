import type { MenuItem, WasteEntry } from "@/types";

export function calculateRevenue(items: { revenue: number }[]) {
  return items.reduce((sum, item) => sum + item.revenue, 0);
}

export function calculateAverageOrderValue(revenue: number, orders: number) {
  return orders ? revenue / orders : 0;
}

export function calculateFoodCost(cost: number, revenue: number) {
  return revenue ? (cost / revenue) * 100 : 0;
}

export function calculateWasteCost(waste: WasteEntry[]) {
  return waste.reduce((sum, row) => sum + row.cost, 0);
}

export function classifyMenuEngineeringItem(item: MenuItem) {
  const popularity = item.quantitySold > 120 ? "high" : "low";
  const profit = item.sellingPrice - item.cost > 8 ? "high" : "low";
  if (popularity === "high" && profit === "high") return "Stars";
  if (popularity === "high" && profit === "low") return "Plowhorses";
  if (popularity === "low" && profit === "high") return "Puzzles";
  return "Dogs";
}

export function calculateABCAnalysis(items: MenuItem[]) {
  const sorted = [...items].sort((a, b) => b.quantitySold - a.quantitySold);
  return sorted.map((item, idx) => ({
    itemId: item.id,
    bucket: idx < sorted.length * 0.2 ? "A" : idx < sorted.length * 0.5 ? "B" : "C",
  }));
}
