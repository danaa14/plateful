import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DollarSign, ShieldCheck, ShoppingBasket, AlertTriangle } from "lucide-react";
import { getDashboardData } from "@/lib/api/dashboard-api";
import { runForecast } from "@/lib/api/forecast-api";
import { useBusinessStore } from "@/stores/business-store";
import { PageHeader } from "@/components/layout/PageHeader";
import { MetricCard } from "@/components/metric-cards/MetricCard";
import { ChartCard } from "@/components/charts/ChartCard";
import { DataTable } from "@/components/tables/DataTable";
import { Button } from "@/components/ui/button";
import { LineChart, Line, CartesianGrid, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";
import { formatCurrency } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function DashboardPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["dashboard", businessId, locationId], queryFn: () => getDashboardData({ businessId, locationId }) });
  const forecastMutation = useMutation({
    mutationFn: () => runForecast({ businessId, locationId, horizonDays: 14 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["forecast"] });
      toast.success("Forecast generated and dashboard updated.");
    },
  });

  const stockColumns: ColumnDef<any>[] = [
    { header: "Item", accessorKey: "name" },
    { header: "Current stock", accessorKey: "currentStock" },
    { header: "Reorder point", accessorKey: "reorderPoint" },
    { header: "Status", accessorKey: "status" },
    { header: "Action", cell: () => <Button size="sm" variant="outline">Review</Button> },
  ];

  const poColumns: ColumnDef<any>[] = [
    { header: "PO", accessorKey: "number" },
    { header: "Status", accessorKey: "status" },
    { header: "Delivery", accessorKey: "deliveryDate" },
    { header: "Total", cell: ({ row }) => formatCurrency(row.original.subtotal, "EUR") },
  ];

  const data = query.data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard"
        description="Operational command center for forecasting, inventory and purchasing"
        actions={<div className="flex gap-2"><Button onClick={() => forecastMutation.mutate()} disabled={forecastMutation.isPending}>Generate forecast</Button><Button variant="secondary" onClick={() => navigate("/app/imports")}>Import data</Button></div>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Today forecasted revenue" value={formatCurrency(data?.metrics.forecastRevenue ?? 0, "EUR")} icon={DollarSign} description="vs previous period" change="+8.2%" status="success" loading={query.isLoading} />
        <MetricCard title="Forecast confidence" value={data?.metrics.confidence ?? 0} unit="%" icon={ShieldCheck} description="last run" change="High" status="info" loading={query.isLoading} />
        <MetricCard title="Items at stock risk" value={data?.metrics.stockRisk ?? 0} icon={AlertTriangle} description="need action" change="Critical" status="critical" loading={query.isLoading} />
        <MetricCard title="Open purchase orders" value={data?.metrics.openPO ?? 0} icon={ShoppingBasket} description="awaiting delivery" change="On track" status="default" loading={query.isLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Sales Forecast vs Actual">
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={(data?.forecastItems ?? []).map((f) => ({ date: f.date.slice(5), forecast: f.forecastQuantity, lower: f.lowerBound, upper: f.upperBound }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <Tooltip />
                <Line type="monotone" dataKey="forecast" stroke="#1F006C" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="lower" stroke="#53B3CB" strokeDasharray="4 4" dot={false} />
                <Line type="monotone" dataKey="upper" stroke="#F15946" strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <ChartCard title="Today’s Action Plan">
          <div className="space-y-2 text-sm">
            {[
              "Order 12 kg chicken breast from FreshMeat before 14:00",
              "Reduce lettuce order by 30% due overstock risk",
              "Approve purchase order PO-1042",
              "Review Saturday forecast confidence",
            ].map((task) => (
              <div key={task} className="flex items-center justify-between rounded-lg border p-3">
                <p>{task}</p>
                <Button size="sm" variant="outline" onClick={() => navigate(task.includes("purchase") ? "/app/orders" : task.includes("forecast") ? "/app/forecasting" : "/app/inventory")}>Open</Button>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      <DataTable data={data?.inventory ?? []} columns={stockColumns} />
      <DataTable data={data?.orders ?? []} columns={poColumns} />
    </div>
  );
}
