import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { Button } from "@/components/ui/button";
import { getAlerts, updateAlertStatus } from "@/lib/storage/repositories/alert-repository";
import { useBusinessStore } from "@/stores/business-store";
import type { ColumnDef } from "@tanstack/react-table";
import type { Alert } from "@/types";
import { toast } from "sonner";

export function AlertsPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["alerts", businessId, locationId], queryFn: () => getAlerts({ businessId, locationId }) });
  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Alert["status"] }) => updateAlertStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Alert updated.");
    },
  });
  const columns: ColumnDef<Alert>[] = [
    { header: "Severity", accessorKey: "severity" },
    { header: "Category", accessorKey: "category" },
    { header: "Title", accessorKey: "title" },
    { header: "Status", accessorKey: "status" },
    {
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => mutation.mutate({ id: row.original.id, status: "Acknowledged" })}>Acknowledge</Button>
          <Button size="sm" variant="outline" onClick={() => mutation.mutate({ id: row.original.id, status: "Resolved" })}>Resolve</Button>
          <Button size="sm" variant="ghost" onClick={() => mutation.mutate({ id: row.original.id, status: "Dismissed" })}>Dismiss</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Alerts" description="Actionable alerts generated from local inventory, imports, forecasts and orders." />
      <DataTable data={query.data ?? []} columns={columns} />
    </div>
  );
}
