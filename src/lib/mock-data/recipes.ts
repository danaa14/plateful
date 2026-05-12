import type { Recipe } from "@/types";
import { menuItems } from "@/lib/mock-data/menu-items";
import { inventoryItems } from "@/lib/mock-data/inventory-items";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

export const recipes: Recipe[] = Array.from({ length: 50 }).map((_, i) => {
  const menu = menuItems[i % menuItems.length];
  const ingredients = Array.from({ length: 4 }).map((__, j) => {
    const inv = inventoryItems[(i * 3 + j) % inventoryItems.length];
    return {
      id: `ri-${i}-${j}`,
      recipeId: `recipe-${i + 1}`,
      inventoryItemId: inv.id,
      quantity: Number((0.3 + j * 0.2).toFixed(2)),
      unit: inv.unit,
      wastePercentage: j * 2,
    };
  });

  return {
    id: `recipe-${i + 1}`,
    businessId: DEMO_BUSINESS_ID,
    locationId: menu.locationId,
    menuItemId: menu.id,
    name: `${menu.name} Recipe`,
    ingredients,
    completeness: 75 + (i % 4) * 6,
    updatedAt: new Date(Date.now() - i * 86_400_000).toISOString(),
  };
});
