import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getForecastOverview, runForecast } from "@/lib/api/forecast-api";
import { useBusinessStore } from "@/stores/business-store";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartCard } from "@/components/charts/ChartCard";
import { DataTable } from "@/components/tables/DataTable";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, LineChart, Line, XAxis, CartesianGrid, Tooltip } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

export function ForecastingPage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["forecast", businessId, locationId], queryFn: () => getForecastOverview({ businessId, locationId }) });
  const forecastMutation = useMutation({
    mutationFn: () => runForecast({ businessId, locationId, horizonDays: 14 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forecast"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Forecast generated from current sales, recipes, and inventory.");
    },
  });

  const cols: ColumnDef<any>[] = [
    { header: "Date", accessorKey: "date" },
    { header: "Forecast", accessorKey: "forecastQuantity" },
    { header: "Lower", accessorKey: "lowerBound" },
    { header: "Upper", accessorKey: "upperBound" },
    { header: "Confidence", accessorKey: "confidence" },
    { header: "Explanation", accessorKey: "explanation" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Forecasting"
        description="AI-driven demand forecast across sales, menu items and ingredients"
        actions={<Button onClick={() => forecastMutation.mutate()} disabled={forecastMutation.isPending}>{forecastMutation.isPending ? "Generating..." : "Generate forecast"}</Button>}
      />
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sales">Sales Forecast</TabsTrigger>
          <TabsTrigger value="accuracy">Accuracy</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <ChartCard title="Forecasted revenue by day">
            <div className="h-80">
              <ResponsiveContainer>
                <LineChart data={query.data?.items ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <Tooltip />
                  <Line dataKey="forecastQuantity" stroke="#1F006C" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </TabsContent>
        <TabsContent value="sales"><DataTable data={query.data?.items ?? []} columns={cols} /></TabsContent>
        <TabsContent value="accuracy">
          <ChartCard title="Accuracy trend">
            <div className="h-72">
              <ResponsiveContainer>
                <LineChart data={query.data?.accuracyHistory ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <Tooltip />
                  <Line dataKey="accuracy" stroke="#53B3CB" />
                  <Line dataKey="mape" stroke="#F15946" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </TabsContent>
        <TabsContent value="settings"><p className="text-sm text-muted-foreground">Forecast horizon, safety stock and confidence thresholds are configurable in Settings.</p></TabsContent>
      </Tabs>
    </div>
  );
}
