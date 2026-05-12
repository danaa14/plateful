import type { ImportJob, InventoryItem, MenuItem, SalesHistoryRow } from "@/types";
import { getImportJob, getImportJobs, markImportRolledBack, saveImportJob } from "@/lib/storage/repositories/import-repository";
import { addSales, getSales } from "@/lib/storage/repositories/sales-repository";
import { getInventoryItems, upsertInventoryItems } from "@/lib/storage/repositories/inventory-repository";
import { getMenuItems, upsertMenuItems } from "@/lib/storage/repositories/menu-repository";
import { updateWorkspace } from "@/lib/storage/db";
import type { ParsedSalesRow } from "@/lib/imports/sales-csv";
import type { ParsedInventoryRow } from "@/lib/imports/inventory-csv";

export async function getImportHistory() {
  return getImportJobs();
}

export async function getImportDetail(importId: string) {
  return getImportJob(importId);
}

export async function commitSalesImport(params: {
  businessId: string;
  locationId: string;
  fileName: string;
  mappedRows: ParsedSalesRow[];
  validCount: number;
  warningCount: number;
  errorCount: number;
  qualityScore: number;
  mapping: Record<string, string>;
}) {
  const importId = `imp-${Date.now()}`;
  const createdSales: SalesHistoryRow[] = params.mappedRows.map((row, idx) => ({
    id: `${importId}-sale-${idx}`,
    businessId: params.businessId,
    locationId: params.locationId,
    date: row.date,
    menuItemId: row.productId ?? `menu-auto-${row.productName.toLowerCase().replace(/\s+/g, "-")}`,
    quantity: row.quantitySold,
    revenue: row.totalSales,
  }));

  await addSales(createdSales);

  const existingMenu = await getMenuItems({ businessId: params.businessId, locationId: params.locationId });
  const knownNames = new Set(existingMenu.map((m) => m.name.toLowerCase()));
  const autoMenu: MenuItem[] = [];
  params.mappedRows.forEach((row, idx) => {
    if (!knownNames.has(row.productName.toLowerCase())) {
      knownNames.add(row.productName.toLowerCase());
      autoMenu.push({
        id: `menu-auto-${Date.now()}-${idx}`,
        businessId: params.businessId,
        locationId: params.locationId,
        name: row.productName,
        posProductId: row.productId ?? `AUTO-${idx}`,
        category: (row.category as MenuItem["category"]) ?? "Salads",
        sellingPrice: row.unitPrice,
        cost: 0,
        quantitySold: row.quantitySold,
        active: true,
        seasonal: false,
        station: "Kitchen",
        description: "Auto-created from sales import",
      });
    }
  });
  if (autoMenu.length) await upsertMenuItems(autoMenu);

  const job: ImportJob = {
    id: importId,
    businessId: params.businessId,
    locationId: params.locationId,
    dataType: "Sales",
    fileName: params.fileName,
    qualityScore: params.qualityScore,
    rowsImported: params.validCount,
    warningCount: params.warningCount,
    errorCount: params.errorCount,
    status: "Completed",
    importedBy: "Team Member 1",
    createdAt: new Date().toISOString(),
    errors: [],
    mapping: params.mapping,
    rollbackSnapshot: {
      createdSalesIds: createdSales.map((s) => s.id),
      createdMenuItemIds: autoMenu.map((m) => m.id),
    },
  };
  await saveImportJob(job);
  return job;
}

function calcStatus(item: InventoryItem): InventoryItem["status"] {
  if (item.currentStock <= 0) return "Out of stock";
  if (item.currentStock <= item.reorderPoint) return "Low stock";
  if (item.currentStock > item.reorderPoint * 2.5) return "Overstock";
  return "OK";
}

export async function commitInventoryImport(params: {
  businessId: string;
  locationId: string;
  fileName: string;
  mappedRows: ParsedInventoryRow[];
  validCount: number;
  warningCount: number;
  errorCount: number;
  qualityScore: number;
  mapping: Record<string, string>;
}) {
  const importId = `imp-${Date.now()}`;
  const existing = await getInventoryItems({ businessId: params.businessId, locationId: params.locationId });
  const createdIds: string[] = [];
  const updatedBefore: InventoryItem[] = [];

  const upserts: InventoryItem[] = params.mappedRows.map((row, idx) => {
    const found = existing.find((e) => e.name.toLowerCase() === row.name.toLowerCase());
    if (found) updatedBefore.push(found);
    const next: InventoryItem = {
      id: found?.id ?? `inv-import-${Date.now()}-${idx}`,
      businessId: params.businessId,
      locationId: params.locationId,
      name: row.name,
      sku: row.sku,
      category: row.category,
      unit: row.unit,
      currentStock: row.currentStock,
      minimumStock: row.minimumStock,
      reorderPoint: row.reorderPoint,
      safetyStock: row.safetyStock,
      costPerUnit: row.costPerUnit,
      supplierId: undefined,
      storageLocationId: row.storageLocation,
      expiryDate: row.expiryDate,
      status: "OK",
      lastCountedAt: new Date().toISOString(),
    };
    next.status = calcStatus(next);
    if (!found) createdIds.push(next.id);
    return next;
  });

  await upsertInventoryItems(upserts);
  const job: ImportJob = {
    id: importId,
    businessId: params.businessId,
    locationId: params.locationId,
    dataType: "Inventory",
    fileName: params.fileName,
    qualityScore: params.qualityScore,
    rowsImported: params.validCount,
    warningCount: params.warningCount,
    errorCount: params.errorCount,
    status: "Completed",
    importedBy: "Team Member 1",
    createdAt: new Date().toISOString(),
    errors: [],
    mapping: params.mapping,
    rollbackSnapshot: {
      createdInventoryIds: createdIds,
      updatedInventoryBefore: updatedBefore,
    },
  };
  await saveImportJob(job);
  return job;
}

export async function rollbackImport(importId: string) {
  const job = await getImportJob(importId);
  if (!job?.rollbackSnapshot) return;

  await updateWorkspace((prev) => {
    let next = { ...prev };
    if (job.rollbackSnapshot?.createdSalesIds?.length) {
      const ids = new Set(job.rollbackSnapshot.createdSalesIds);
      next.sales = next.sales.filter((s) => !ids.has(s.id));
    }
    if (job.rollbackSnapshot?.createdMenuItemIds?.length) {
      const ids = new Set(job.rollbackSnapshot.createdMenuItemIds);
      next.menuItems = next.menuItems.filter((m) => !ids.has(m.id));
    }
    if (job.rollbackSnapshot?.createdInventoryIds?.length) {
      const ids = new Set(job.rollbackSnapshot.createdInventoryIds);
      next.inventory = next.inventory.filter((i) => !ids.has(i.id));
    }
    if (job.rollbackSnapshot?.updatedInventoryBefore?.length) {
      const beforeById = new Map(job.rollbackSnapshot.updatedInventoryBefore.map((i) => [i.id, i]));
      next.inventory = next.inventory.map((inv) => beforeById.get(inv.id) ?? inv);
    }
    return next;
  });

  await markImportRolledBack(importId);
}

export async function getSalesImportImpact(params: { businessId: string; locationId: string }) {
  const sales = await getSales({ businessId: params.businessId, locationId: params.locationId });
  return {
    rows: sales.length,
    revenue: sales.reduce((sum, row) => sum + row.revenue, 0),
  };
}
