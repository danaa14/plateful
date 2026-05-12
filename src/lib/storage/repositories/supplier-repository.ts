import type { Supplier } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getSuppliers() {
  const db = await loadWorkspace();
  return db.suppliers;
}

export async function upsertSuppliers(suppliers: Supplier[]) {
  await updateWorkspace((prev) => {
    const map = new Map(prev.suppliers.map((s) => [s.id, s]));
    suppliers.forEach((s) => map.set(s.id, s));
    return { ...prev, suppliers: Array.from(map.values()) };
  });
}
