import type { InventoryItem, Recipe } from "@/types";

export function calculateRecipeCost(recipe: Recipe, inventory: InventoryItem[]) {
  return recipe.ingredients.reduce((sum, ing) => {
    const item = inventory.find((inv) => inv.id === ing.inventoryItemId);
    if (!item) return sum;
    const adjustedQty = ing.quantity * (1 + ing.wastePercentage / 100);
    return sum + adjustedQty * item.costPerUnit;
  }, 0);
}

export function calculateFoodCostPercentage(cost: number, sellingPrice: number) {
  if (!sellingPrice) return 0;
  return (cost / sellingPrice) * 100;
}

export function calculateGrossProfit(sellingPrice: number, cost: number) {
  return sellingPrice - cost;
}

export function calculateGrossMargin(sellingPrice: number, cost: number) {
  if (!sellingPrice) return 0;
  return ((sellingPrice - cost) / sellingPrice) * 100;
}

export function calculateRecipeCompleteness(recipe: Recipe) {
  return Math.min(100, recipe.ingredients.length * 22);
}

export function getRecipeWarnings(foodCost: number, margin: number) {
  const warnings: string[] = [];
  if (foodCost > 35) warnings.push("Food cost too high");
  if (margin < 55) warnings.push("Margin too low");
  return warnings;
}
