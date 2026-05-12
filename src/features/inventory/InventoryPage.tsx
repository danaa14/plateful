import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addInventoryItem, adjustStock, getInventory, recordWaste } from "@/lib/api/inventory-api";
import { useBusinessStore } from "@/stores/business-store";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { exportToCsv } from "@/lib/utils/export-to-csv";
import { toast } from "sonner";

export function InventoryPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["inventory", businessId, locationId], queryFn: () => getInventory({ businessId, locationId }) });
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["inventory"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
  };
  const addMutation = useMutation({
    mutationFn: () => addInventoryItem({
      id: `inv-${Date.now()}`,
      businessId,
      locationId,
      name: `New item ${Date.now().toString().slice(-4)}`,
      sku: `SKU-${Date.now().toString().slice(-4)}`,
      category: "Uncategorized",
      unit: "kg",
      currentStock: 10,
      minimumStock: 2,
      reorderPoint: 4,
      safetyStock: 2,
      costPerUnit: 3.5,
      status: "OK",
      lastCountedAt: new Date().toISOString(),
    }),
    onSuccess: () => { invalidate(); toast.success("Inventory item added."); },
  });
  const adjustMutation = useMutation({
    mutationFn: (itemId: string) => adjustStock({ itemId, businessId, locationId, quantityChange: 1, reason: "Manual adjustment" }),
    onSuccess: () => { invalidate(); toast.success("Stock adjusted by +1."); },
  });
  const wasteMutation = useMutation({
    mutationFn: (itemId: string) => recordWaste({ businessId, locationId, inventoryItemId: itemId, quantity: 1, reason: "Spoilage" }),
    onSuccess: () => { invalidate(); toast.success("Waste recorded and inventory updated."); },
  });

  const cols: ColumnDef<any>[] = [
    { header: "Item", accessorKey: "name" },
    { header: "SKU", accessorKey: "sku" },
    { header: "Category", accessorKey: "category" },
    { header: "Current stock", accessorKey: "currentStock" },
    { header: "Unit", accessorKey: "unit" },
    { header: "Reorder point", accessorKey: "reorderPoint" },
    { header: "Cost/unit", accessorKey: "costPerUnit" },
    { header: "Status", accessorKey: "status" },
    {
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => adjustMutation.mutate(row.original.id)}>Adjust +1</Button>
          <Button size="sm" variant="ghost" onClick={() => wasteMutation.mutate(row.original.id)}>Waste 1</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory"
        description="Monitor stock levels, status, movement and reorder signals"
        actions={<div className="flex gap-2"><Button onClick={() => addMutation.mutate()}>Add item</Button><Button variant="outline" onClick={() => exportToCsv("inventory.csv", (query.data ?? []) as any)}>Export CSV</Button></div>}
      />
      <DataTable data={query.data ?? []} columns={cols} />
    </div>
  );
}
