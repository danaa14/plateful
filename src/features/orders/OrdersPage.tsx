import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { Button } from "@/components/ui/button";
import { getPurchaseOrders, receivePurchaseOrder, updatePurchaseOrderStatus } from "@/lib/api/order-api";
import { useBusinessStore } from "@/stores/business-store";
import { formatCurrency } from "@/lib/utils";
import { exportToCsv } from "@/lib/utils/export-to-csv";
import type { ColumnDef } from "@tanstack/react-table";
import type { PurchaseOrder } from "@/types";
import { toast } from "sonner";

const nextStatus: Partial<Record<PurchaseOrder["status"], PurchaseOrder["status"]>> = {
  Draft: "Pending approval",
  "Pending approval": "Approved",
  Approved: "Sent",
  Sent: "Received",
  "Partially received": "Received",
};

export function OrdersPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["orders", businessId, locationId], queryFn: () => getPurchaseOrders({ businessId, locationId }) });
  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: PurchaseOrder["status"] }) => updatePurchaseOrderStatus({ orderId, businessId, locationId, status }),
    onSuccess: () => { queryClient.invalidateQueries(); toast.success("Purchase order status updated."); },
  });
  const receiveMutation = useMutation({
    mutationFn: (po: PurchaseOrder) => receivePurchaseOrder({ businessId, locationId, orderId: po.id, receivedItems: po.items.map((item) => ({ inventoryItemId: item.inventoryItemId, quantity: item.adjustedQuantity })) }),
    onSuccess: () => { queryClient.invalidateQueries(); toast.success("Delivery received and inventory updated."); },
  });
  const columns: ColumnDef<PurchaseOrder>[] = [
    { header: "PO", accessorKey: "number" },
    { header: "Supplier", accessorKey: "supplierId" },
    { header: "Status", accessorKey: "status" },
    { header: "Delivery", accessorKey: "deliveryDate" },
    { header: "Total", cell: ({ row }) => formatCurrency(row.original.subtotal, "EUR") },
    {
      header: "Actions",
      cell: ({ row }) => {
        const po = row.original;
        const next = nextStatus[po.status];
        return (
          <div className="flex flex-wrap gap-2">
            {next && <Button size="sm" variant="outline" onClick={() => next === "Received" ? receiveMutation.mutate(po) : statusMutation.mutate({ orderId: po.id, status: next })}>{next === "Received" ? "Receive" : next}</Button>}
            {po.status !== "Received" && po.status !== "Cancelled" && <Button size="sm" variant="ghost" onClick={() => statusMutation.mutate({ orderId: po.id, status: "Cancelled" })}>Cancel</Button>}
            <Button size="sm" variant="secondary" onClick={() => exportToCsv(`${po.number}.csv`, po.items as any)}>Export CSV</Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Orders" description="Approve, send, receive and export purchase orders. Receiving updates inventory." />
      <DataTable data={query.data ?? []} columns={columns} />
    </div>
  );
}
