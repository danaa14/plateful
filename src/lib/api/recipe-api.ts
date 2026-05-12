import { byBusinessAndLocation, mockDelay } from "@/lib/api/mock-api";
import { recipes } from "@/lib/mock-data/recipes";

export async function getRecipes(params: { businessId: string; locationId: string }) {
  await mockDelay();
  return byBusinessAndLocation(recipes, params.businessId, params.locationId);
}
