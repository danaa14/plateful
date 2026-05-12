import { useQuery } from "@tanstack/react-query";
import { Clock, DollarSign, RotateCcw, ShoppingBag, Timer, TrendingUp, Users, Utensils } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChartCard } from "@/components/charts/ChartCard";
import { DataTable } from "@/components/tables/DataTable";
import { MetricCard } from "@/components/metric-cards/MetricCard";
import { getAnalyticsData } from "@/lib/api/analytics-api";
import { useBusinessStore } from "@/stores/business-store";
import { formatCurrency } from "@/lib/utils";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, CartesianGrid, LineChart, Line, AreaChart, Area } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";

export function AnalyticsPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const query = useQuery({ queryKey: ["analytics", businessId, locationId], queryFn: () => getAnalyticsData({ businessId, locationId }) });
  const columns: ColumnDef<any>[] = [
    { header: "Dish", accessorKey: "name" },
    { header: "Category", accessorKey: "category" },
    { header: "Quantity", accessorKey: "quantity" },
    { header: "Revenue", cell: ({ row }) => formatCurrency(row.original.revenue, "EUR") },
    { header: "Margin", cell: ({ row }) => `${row.original.marginPct}%` },
    { header: "Prep", cell: ({ row }) => `${row.original.avgPrepMinutes} min` },
    { header: "Trend", accessorKey: "trend" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Analytics" description="Restaurant-specific BI connecting revenue, demand, kitchen load, labor, waste and customer behavior." />
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard title="Revenue" value={formatCurrency(query.data?.summary.revenue ?? 0, "EUR")} icon={DollarSign} change={`${query.data?.summary.operatingMargin ?? 0}% margin`} status="success" />
        <MetricCard title="Orders" value={query.data?.summary.orders ?? 0} icon={ShoppingBag} change={`${formatCurrency(query.data?.summary.averageOrderValue ?? 0, "EUR")} AOV`} status="info" />
        <MetricCard title="Repeat rate" value={query.data?.summary.repeatRate ?? 0} unit="%" icon={RotateCcw} change="customer behavior" status="default" />
        <MetricCard title="Table turnover" value={query.data?.summary.tableTurnover ?? 0} unit="x" icon={Users} change={`${query.data?.summary.avgWaitMinutes ?? 0} min wait`} status="warning" />
        <MetricCard title="Prep time" value={query.data?.summary.avgPrepMinutes ?? 0} unit="min" icon={Timer} change="kitchen velocity" status="info" />
        <MetricCard title="Food cost" value={query.data?.summary.foodCostPct ?? 0} unit="%" icon={Utensils} change="ingredient control" status="warning" />
        <MetricCard title="Labor cost" value={query.data?.summary.laborCostPct ?? 0} unit="%" icon={Clock} change="staff efficiency" status="default" />
        <MetricCard title="Net profit" value={formatCurrency(query.data?.summary.netProfit ?? 0, "EUR")} icon={TrendingUp} change="after opex/tax" status="success" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Revenue, orders and kitchen load move together">
          <div className="h-72"><ResponsiveContainer><LineChart data={query.data?.daily ?? []}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><Tooltip /><Line dataKey="revenue" stroke="#1F006C" strokeWidth={2} /><Line dataKey="orders" stroke="#53B3CB" /><Line dataKey="kitchenLoad" stroke="#F15946" /></LineChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Channel mix: dine-in, delivery, takeaway">
          <div className="h-72"><ResponsiveContainer><AreaChart data={query.data?.daily ?? []}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><Tooltip /><Area dataKey="dineInRevenue" stackId="1" stroke="#1F006C" fill="#1F006C" /><Area dataKey="deliveryRevenue" stackId="1" stroke="#53B3CB" fill="#53B3CB" /><Area dataKey="takeawayRevenue" stackId="1" stroke="#F9C22E" fill="#F9C22E" /></AreaChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Peak-hour analysis">
          <div className="h-72"><ResponsiveContainer><BarChart data={query.data?.hourly ?? []}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hour" /><Tooltip /><Bar dataKey="orders" fill="#1F006C" /><Bar dataKey="waitMinutes" fill="#F15946" /></BarChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="AI operations brief">
          <div className="space-y-3">
            {(query.data?.insights ?? []).slice(0, 5).map((insight) => (
              <div key={insight.title} className="rounded-lg border p-3 text-sm">
                <div className="font-semibold">{insight.title}</div>
                <p className="mt-1 text-muted-foreground">{insight.explanation}</p>
                <p className="mt-2 text-primary">{insight.action}</p>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
      <DataTable data={query.data?.dishPerformance ?? []} columns={columns} />
    </div>
  );
}
