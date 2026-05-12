import { updateWorkspace, loadWorkspace } from "@/lib/storage/db";
import type { SalesHistoryRow } from "@/types";

export async function getSales(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return db.sales.filter((s) => s.businessId === params.businessId && (!params.locationId || s.locationId === params.locationId));
}

export async function addSales(records: SalesHistoryRow[]) {
  await updateWorkspace((prev) => ({ ...prev, sales: [...prev.sales, ...records] }));
}

export async function deleteSalesByImportId(importId: string) {
  await updateWorkspace((prev) => ({ ...prev, sales: prev.sales.filter((s) => !s.id.startsWith(importId)) }));
}
