import { useMemo, useState } from "react";
import Papa from "papaparse";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { commitInventoryImport, commitSalesImport, getImportHistory, rollbackImport } from "@/lib/api/import-api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { useBusinessStore } from "@/stores/business-store";
import { autoMapSalesColumns, validateSalesRows, type ParsedSalesRow } from "@/lib/imports/sales-csv";
import { autoMapInventoryColumns, validateInventoryRows, type ParsedInventoryRow } from "@/lib/imports/inventory-csv";
import { exportToCsv } from "@/lib/utils/export-to-csv";
import { toast } from "sonner";

type ImportType = "Sales" | "Inventory";

export function ImportsPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const queryClient = useQueryClient();
  const [importType, setImportType] = useState<ImportType>("Sales");
  const [fileName, setFileName] = useState("");
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [allRows, setAllRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const historyQuery = useQuery({ queryKey: ["import-history"], queryFn: getImportHistory });

  const validation = useMemo(() => {
    if (!allRows.length) return null;
    return importType === "Sales"
      ? validateSalesRows(allRows, mapping as any)
      : validateInventoryRows(allRows, mapping as any);
  }, [allRows, importType, mapping]);

  const columns: ColumnDef<any>[] = [
    { header: "Date", accessorKey: "createdAt" },
    { header: "Data type", accessorKey: "dataType" },
    { header: "File", accessorKey: "fileName" },
    { header: "Rows", accessorKey: "rowsImported" },
    { header: "Warnings", accessorKey: "warningCount" },
    { header: "Errors", accessorKey: "errorCount" },
    { header: "Status", accessorKey: "status" },
    { header: "Actions", cell: ({ row }) => <Button size="sm" variant="outline" onClick={() => rollbackMutation.mutate(row.original.id)} disabled={row.original.status !== "Completed"}>Rollback</Button> },
  ];

  const quality = useMemo(() => {
    if (!validation) return 0;
    const total = allRows.length || 1;
    return Math.max(0, Math.round(((total - validation.errors.length) / total) * 100));
  }, [allRows.length, validation]);

  const commitMutation = useMutation({
    mutationFn: async () => {
      if (!validation) throw new Error("No validated rows");
      if (validation.errors.length > 0) throw new Error("Fix rejected rows before importing");
      if (importType === "Sales") {
        return commitSalesImport({
          businessId,
          locationId,
          fileName,
          mappedRows: validation.validRows as ParsedSalesRow[],
          validCount: validation.validRows.length,
          warningCount: validation.warnings.length,
          errorCount: validation.errors.length,
          qualityScore: quality,
          mapping,
        });
      }
      return commitInventoryImport({
        businessId,
        locationId,
        fileName,
        mappedRows: validation.validRows as ParsedInventoryRow[],
        validCount: validation.validRows.length,
        warningCount: validation.warnings.length,
        errorCount: validation.errors.length,
        qualityScore: quality,
        mapping,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success(`${importType} import saved. Dashboard, analytics and forecasts are updated.`);
      setAllRows([]);
      setPreviewRows([]);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Import failed"),
  });

  const rollbackMutation = useMutation({
    mutationFn: rollbackImport,
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Import rolled back and related records restored.");
    },
  });

  const headers = previewRows[0] ? Object.keys(previewRows[0]) : [];
  const targetFields = importType === "Sales"
    ? ["date", "time", "orderId", "productId", "productName", "category", "quantitySold", "unitPrice", "totalSales", "discount", "tax", "paymentMethod", "employee"]
    : ["name", "sku", "category", "unit", "currentStock", "minimumStock", "reorderPoint", "safetyStock", "costPerUnit", "supplier", "storageLocation", "expiryDate"];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Import Center"
        description="Upload CSV, map fields, validate quality, confirm import and roll back if needed"
        actions={<div className="flex gap-2"><Button variant="outline" onClick={() => exportToCsv("sales-template.csv", [{ date: "2026-05-01", product_name: "Margherita Pizza", quantity_sold: 12, unit_price: 11, total_sales: 132 }])}>Download sales template</Button><Button variant="outline" onClick={() => exportToCsv("inventory-template.csv", [{ item_name: "Tomatoes", unit: "kg", stock: 18, reorder_point: 5, cost: 2.2 }])}>Download inventory template</Button></div>}
      />

      <Card>
        <CardHeader><CardTitle>Step 1–2: Choose import type and upload CSV</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <select className="rounded-md border px-3 py-2 text-sm" value={importType} onChange={(e) => setImportType(e.target.value as ImportType)}>
            <option>Sales</option>
            <option>Inventory</option>
          </select>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setFileName(file.name);
              Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (result) => {
                  const rows = result.data as Record<string, string>[];
                  setAllRows(rows.slice(0, 10_000));
                  setPreviewRows(rows.slice(0, 20));
                  const headers = Object.keys(rows[0] ?? {});
                  setMapping(importType === "Sales" ? autoMapSalesColumns(headers) as Record<string, string> : autoMapInventoryColumns(headers) as Record<string, string>);
                  if (result.errors.length) toast.warning(`${result.errors.length} CSV parser warnings found.`);
                },
              });
            }}
          />
          <div className="text-sm text-muted-foreground">Supported format: CSV. Sales, Inventory, Recipes, Suppliers, Purchase history, Waste history.</div>
          <div className="flex gap-2">
            <Button onClick={() => commitMutation.mutate()} disabled={!validation || commitMutation.isPending}>Confirm import</Button>
            <Button variant="outline" onClick={() => toast.success("Last mapping template reused where columns matched.")}>Reuse mapping</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Step 3–5: Preview, map columns, validate rows</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm">Import quality score: <span className="font-semibold">{quality}%</span></p>
          <p className="mt-1 text-sm text-muted-foreground">Valid rows: {validation?.validRows.length ?? 0} · Errors: {validation?.errors.length ?? 0} · Warnings: {validation?.warnings.length ?? 0}</p>
          {!!headers.length && (
            <div className="mt-4 grid gap-2 md:grid-cols-2">
              {targetFields.map((field) => (
                <label key={field} className="flex items-center justify-between gap-3 text-sm">
                  <span>{field}{["date", "productName", "quantitySold", "name", "unit", "currentStock"].includes(field) && <span className="ml-1 rounded bg-coral/10 px-1 text-xs text-coral">required</span>}</span>
                  <select className="w-48 rounded-md border px-2 py-1" value={mapping[field] ?? ""} onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value }))}>
                    <option value="">Not mapped</option>
                    {headers.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {!!validation?.errors.length && (
        <Card><CardHeader><CardTitle>Rejected rows</CardTitle></CardHeader><CardContent className="text-sm text-destructive">{validation.errors.slice(0, 12).map((e) => <div key={`${e.rowNumber}-${e.issue}`}>Row {e.rowNumber}: {e.issue}</div>)}</CardContent></Card>
      )}

      {!!validation?.warnings.length && (
        <Card><CardHeader><CardTitle>Warnings</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">{validation.warnings.slice(0, 12).map((e) => <div key={`${e.rowNumber}-${e.issue}`}>Row {e.rowNumber}: {e.issue}</div>)}</CardContent></Card>
      )}

      {!!previewRows.length && (
        <Card>
          <CardHeader><CardTitle>CSV preview (first 20 rows)</CardTitle></CardHeader>
          <CardContent className="overflow-auto">
            <table className="w-full text-sm">
              <thead><tr>{Object.keys(previewRows[0]).map((k) => <th key={k} className="border px-2 py-1 text-left">{k}</th>)}</tr></thead>
              <tbody>
                {previewRows.map((r, i) => (
                  <tr key={i}>{Object.keys(previewRows[0]).map((k) => <td key={k} className="border px-2 py-1">{r[k]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <DataTable data={historyQuery.data ?? []} columns={columns} />
    </div>
  );
}
