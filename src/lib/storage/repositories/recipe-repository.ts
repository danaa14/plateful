import type { Recipe } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getRecipes(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return db.recipes.filter((r) => r.businessId === params.businessId && (!params.locationId || r.locationId === params.locationId));
}

export async function upsertRecipes(recipes: Recipe[]) {
  await updateWorkspace((prev) => {
    const map = new Map(prev.recipes.map((r) => [r.id, r]));
    recipes.forEach((r) => map.set(r.id, r));
    return { ...prev, recipes: Array.from(map.values()) };
  });
}
