import type { MenuItem, MenuCategory } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const categories: MenuCategory[] = ["Pizza", "Burgers", "Salads", "Pasta", "Desserts", "Coffee", "Soft drinks", "Cocktails"];

export const menuItems: MenuItem[] = Array.from({ length: 30 }).map((_, i) => {
  const price = 6 + (i % 12) * 1.6;
  const cost = price * (0.22 + (i % 6) * 0.05);
  return {
    id: `menu-${i + 1}`,
    businessId: DEMO_BUSINESS_ID,
    locationId: i % 2 ? "loc-old-town-cafe" : "loc-central-kitchen",
    name: `${categories[i % categories.length]} Item ${i + 1}`,
    posProductId: `POS-${i + 100}`,
    category: categories[i % categories.length],
    sellingPrice: Number(price.toFixed(2)),
    cost: Number(cost.toFixed(2)),
    quantitySold: 80 + (i % 16) * 13,
    active: true,
    seasonal: i % 9 === 0,
    station: i % 2 ? "Bar" : "Kitchen",
    description: "House specialty prepared daily.",
  };
});
