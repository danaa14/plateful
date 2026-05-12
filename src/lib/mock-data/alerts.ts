import type { Alert } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const titles = [
  "Chicken breast low stock",
  "Forecast confidence dropped",
  "PO approval needed",
  "Recipe missing ingredient cost",
  "Import quality low",
  "Waste too high in salads",
  "Stop-buy recommended for lettuce",
  "Delivery overdue",
];

export const alerts: Alert[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `alert-${i + 1}`,
  businessId: DEMO_BUSINESS_ID,
  locationId: i % 2 ? "loc-old-town-cafe" : "loc-central-kitchen",
  category: ["Stock", "Forecast", "Purchasing", "Recipes", "Imports", "Waste", "Finance", "System"][i % 8] as Alert["category"],
  severity: (i % 3 === 0 ? "Critical" : i % 3 === 1 ? "Warning" : "Info") as Alert["severity"],
  title: titles[i % titles.length],
  description: "Action required to prevent margin impact.",
  relatedItem: i % 2 ? "Chicken Breast" : "Caesar Salad",
  status: (i % 4 === 0 ? "New" : i % 4 === 1 ? "Acknowledged" : i % 4 === 2 ? "Resolved" : "Dismissed") as Alert["status"],
  createdAt: new Date(Date.now() - i * 7200_000).toISOString(),
}));
