import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, ChefHat, DollarSign, ShieldCheck, ShoppingBasket, AlertTriangle } from "lucide-react";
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
        <MetricCard title="Live revenue pace" value={formatCurrency(data?.metrics.todayRevenue ?? 0, "EUR")} icon={DollarSign} description="latest operating day" change={`${data?.intelligence.liveOps.revenuePace ?? 0}%`} status="success" loading={query.isLoading} />
        <MetricCard title="Active orders" value={data?.metrics.activeOrders ?? 0} icon={Activity} description={data?.intelligence.liveOps.currentServiceState ?? "Service"} change={`${data?.intelligence.liveOps.occupiedTables ?? 0}/${data?.intelligence.liveOps.totalTables ?? 0} tables`} status="info" loading={query.isLoading} />
        <MetricCard title="Kitchen load" value={data?.metrics.kitchenLoad ?? 0} unit="%" icon={ChefHat} description={`${data?.metrics.avgPrepMinutes ?? 0} min avg prep`} change="live kitchen" status="warning" loading={query.isLoading} />
        <MetricCard title="Operating margin" value={data?.metrics.operatingMargin ?? 0} unit="%" icon={ShieldCheck} description="after food/labor/opex" change="P&L" status="success" loading={query.isLoading} />
        <MetricCard title="Items at stock risk" value={data?.metrics.stockRisk ?? 0} icon={AlertTriangle} description="need action" change="Critical" status="critical" loading={query.isLoading} />
        <MetricCard title="Open purchase orders" value={data?.metrics.openPO ?? 0} icon={ShoppingBasket} description="awaiting delivery" change="On track" status="default" loading={query.isLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Revenue, orders and kitchen load">
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={data?.intelligence.daily ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#1F006C" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="orders" stroke="#53B3CB" dot={false} />
                <Line type="monotone" dataKey="kitchenLoad" stroke="#F15946" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <ChartCard title="AI operations command feed">
          <div className="space-y-2 text-sm">
            {(data?.intelligence.insights ?? []).slice(0, 4).map((insight) => (
              <div key={insight.title} className="rounded-lg border p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{insight.title}</p>
                  <Button size="sm" variant="outline" onClick={() => navigate(insight.title.includes("stock") || insight.title.includes("Inventory") ? "/app/inventory" : insight.title.includes("Food cost") ? "/app/finance" : "/app/analytics")}>Open</Button>
                </div>
                <p className="mt-1 text-muted-foreground">{insight.explanation}</p>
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
