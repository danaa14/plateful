export type ParsedInventoryRow = {
  name: string;
  sku?: string;
  category: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  reorderPoint: number;
  safetyStock: number;
  costPerUnit: number;
  supplier?: string;
  storageLocation?: string;
  expiryDate?: string;
};

const aliases: Record<keyof ParsedInventoryRow, string[]> = {
  name: ["item_name", "item", "product", "ingredient", "name"],
  sku: ["sku", "code", "barcode", "item_code"],
  category: ["category", "group", "type"],
  unit: ["unit", "uom", "measurement"],
  currentStock: ["current_stock", "stock", "quantity", "qty", "balance", "on_hand"],
  minimumStock: ["min_stock", "minimum_stock", "minimum", "par_level"],
  reorderPoint: ["reorder_point", "reorder", "reorder_level"],
  safetyStock: ["safety_stock", "safety"],
  costPerUnit: ["cost", "cost_per_unit", "unit_cost", "price"],
  supplier: ["supplier", "vendor"],
  storageLocation: ["storage_location", "warehouse", "store", "area"],
  expiryDate: ["expiry", "expiry_date", "expiration_date"],
};

function toNumber(raw: string) {
  if (!raw) return NaN;
  return Number(raw.toString().replace(/\s/g, "").replace(",", "."));
}

export function autoMapInventoryColumns(headers: string[]) {
  const mapping: Partial<Record<keyof ParsedInventoryRow, string>> = {};
  const lower = headers.map((h) => h.toLowerCase());
  (Object.keys(aliases) as Array<keyof ParsedInventoryRow>).forEach((field) => {
    const alias = aliases[field].find((a) => lower.includes(a.toLowerCase()));
    if (!alias) return;
    mapping[field] = headers[lower.findIndex((h) => h === alias.toLowerCase())];
  });
  return mapping;
}

export function validateInventoryRows(rows: Record<string, string>[], mapping: Partial<Record<keyof ParsedInventoryRow, string>>) {
  const errors: Array<{ rowNumber: number; issue: string }> = [];
  const warnings: Array<{ rowNumber: number; issue: string }> = [];

  const normalized = rows.map((row, idx) => {
    const rowNumber = idx + 2;
    const name = (row[mapping.name ?? ""] ?? "").trim();
    const unit = (row[mapping.unit ?? ""] ?? "").trim();
    const currentStock = toNumber(row[mapping.currentStock ?? ""] ?? "");
    const category = (row[mapping.category ?? ""] ?? "").trim() || "Uncategorized";

    if (!name) errors.push({ rowNumber, issue: "Missing item name" });
    if (!unit) errors.push({ rowNumber, issue: "Missing unit" });
    if (!Number.isFinite(currentStock)) errors.push({ rowNumber, issue: "Invalid stock quantity" });
    if (currentStock < 0) warnings.push({ rowNumber, issue: "Negative stock quantity" });

    const minimumStock = toNumber(row[mapping.minimumStock ?? ""] ?? "");
    const reorderPoint = toNumber(row[mapping.reorderPoint ?? ""] ?? "");
    const safetyStock = toNumber(row[mapping.safetyStock ?? ""] ?? "");
    const costPerUnit = toNumber(row[mapping.costPerUnit ?? ""] ?? "");

    if (!Number.isFinite(costPerUnit)) warnings.push({ rowNumber, issue: "Missing cost per unit (default 0)" });

    return {
      name,
      sku: row[mapping.sku ?? ""] || undefined,
      category,
      unit,
      currentStock: Number.isFinite(currentStock) ? currentStock : 0,
      minimumStock: Number.isFinite(minimumStock) ? minimumStock : 0,
      reorderPoint: Number.isFinite(reorderPoint) ? reorderPoint : Number.isFinite(minimumStock) ? minimumStock : 0,
      safetyStock: Number.isFinite(safetyStock) ? safetyStock : Number.isFinite(reorderPoint) ? reorderPoint : 0,
      costPerUnit: Number.isFinite(costPerUnit) ? costPerUnit : 0,
      supplier: row[mapping.supplier ?? ""] || undefined,
      storageLocation: row[mapping.storageLocation ?? ""] || undefined,
      expiryDate: row[mapping.expiryDate ?? ""] || undefined,
    } as ParsedInventoryRow;
  });

  return {
    normalized,
    errors,
    warnings,
    validRows: normalized.filter((_, idx) => !errors.some((e) => e.rowNumber === idx + 2)),
  };
}
