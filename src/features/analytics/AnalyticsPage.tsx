import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartCard } from "@/components/charts/ChartCard";
import { DataTable } from "@/components/tables/DataTable";
import { getAnalyticsData } from "@/lib/api/analytics-api";
import { useBusinessStore } from "@/stores/business-store";
import { formatCurrency } from "@/lib/utils";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, CartesianGrid } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";

export function AnalyticsPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const query = useQuery({ queryKey: ["analytics", businessId, locationId], queryFn: () => getAnalyticsData({ businessId, locationId }) });
  const salesByDate = Object.values(
    (query.data?.salesHistory ?? []).reduce<Record<string, { date: string; revenue: number; quantity: number }>>((acc, sale) => {
      const date = sale.date.slice(0, 10);
      acc[date] ??= { date, revenue: 0, quantity: 0 };
      acc[date].revenue += sale.revenue;
      acc[date].quantity += sale.quantity;
      return acc;
    }, {}),
  );
  const columns: ColumnDef<any>[] = [
    { header: "Date", accessorKey: "date" },
    { header: "Menu item", accessorKey: "menuItemId" },
    { header: "Quantity", accessorKey: "quantity" },
    { header: "Revenue", cell: ({ row }) => formatCurrency(row.original.revenue, "EUR") },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Analytics" description="Computed from current local sales, waste, forecasts, inventory and orders." />
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardHeader><CardTitle>Revenue</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{formatCurrency(query.data?.summary.revenue ?? 0, "EUR")}</CardContent></Card>
        <Card><CardHeader><CardTitle>Orders</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{query.data?.summary.orders ?? 0}</CardContent></Card>
        <Card><CardHeader><CardTitle>Average order</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{formatCurrency(query.data?.summary.averageOrderValue ?? 0, "EUR")}</CardContent></Card>
        <Card><CardHeader><CardTitle>Waste cost</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{formatCurrency(query.data?.summary.wasteCost ?? 0, "EUR")}</CardContent></Card>
      </div>
      <ChartCard title="Revenue by day">
        <div className="h-72"><ResponsiveContainer><BarChart data={salesByDate}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><Tooltip /><Bar dataKey="revenue" fill="#1F006C" /></BarChart></ResponsiveContainer></div>
      </ChartCard>
      <DataTable data={query.data?.salesHistory ?? []} columns={columns} />
    </div>
  );
}
