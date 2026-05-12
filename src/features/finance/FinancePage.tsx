import { useQuery } from "@tanstack/react-query";
import { Banknote, BriefcaseBusiness, Calculator, ChefHat, CreditCard, Landmark, Percent, ReceiptText } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { MetricCard } from "@/components/metric-cards/MetricCard";
import { ChartCard } from "@/components/charts/ChartCard";
import { DataTable } from "@/components/tables/DataTable";
import { useBusinessStore } from "@/stores/business-store";
import { getFinanceData } from "@/lib/api/finance-api";
import { formatCurrency } from "@/lib/utils";
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";

export function FinancePage() {
  const businessId = useBusinessStore((s) => s.businessId);
  const locationId = useBusinessStore((s) => s.locationId);
  const query = useQuery({ queryKey: ["finance", businessId, locationId], queryFn: () => getFinanceData({ businessId, locationId }) });
  const finance = query.data?.finance;
  const pnlRows = finance ? [
    { line: "Gross revenue", amount: finance.revenue, group: "Revenue" },
    { line: "Refunds", amount: -finance.refunds, group: "Revenue" },
    { line: "Net revenue", amount: finance.netRevenue, group: "Revenue" },
    { line: "Ingredient costs", amount: -finance.ingredientCosts, group: "COGS" },
    { line: "Supplier invoices", amount: -finance.supplierInvoices, group: "COGS" },
    { line: "Payroll", amount: -finance.payroll, group: "Labor" },
    { line: "Taxes", amount: -finance.taxes, group: "Statutory" },
    { line: "Rent", amount: -finance.rent, group: "Opex" },
    { line: "Utilities", amount: -finance.utilities, group: "Opex" },
    { line: "Marketing", amount: -finance.marketing, group: "Opex" },
    { line: "EBITDA", amount: finance.ebitda, group: "Profit" },
    { line: "Net profit", amount: finance.netProfit, group: "Profit" },
  ] : [];
  const columns: ColumnDef<any>[] = [
    { header: "Line item", accessorKey: "line" },
    { header: "Group", accessorKey: "group" },
    { header: "Amount", cell: ({ row }) => formatCurrency(row.original.amount, "EUR") },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Finance" description="Restaurant P&L connected to sales demand, supplier cost, payroll, tax, refunds and operational expenses." />
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard title="Net revenue" value={formatCurrency(finance?.netRevenue ?? 0, "EUR")} icon={Banknote} change={`${finance?.grossMarginPct ?? 0}% gross margin`} status="success" />
        <MetricCard title="Gross profit" value={formatCurrency(finance?.grossProfit ?? 0, "EUR")} icon={ReceiptText} change="after COGS/refunds" status="info" />
        <MetricCard title="EBITDA" value={formatCurrency(finance?.ebitda ?? 0, "EUR")} icon={BriefcaseBusiness} change="before tax" status="default" />
        <MetricCard title="Net profit" value={formatCurrency(finance?.netProfit ?? 0, "EUR")} icon={Landmark} change={`${finance?.operatingMarginPct ?? 0}% margin`} status="success" />
        <MetricCard title="Food cost" value={finance?.foodCostPct ?? 0} unit="%" icon={ChefHat} change={formatCurrency(finance?.ingredientCosts ?? 0, "EUR")} status="warning" />
        <MetricCard title="Labor cost" value={finance?.laborCostPct ?? 0} unit="%" icon={Calculator} change={formatCurrency(finance?.payroll ?? 0, "EUR")} status="default" />
        <MetricCard title="Refunds" value={formatCurrency(finance?.refunds ?? 0, "EUR")} icon={CreditCard} change="service recovery" status="warning" />
        <MetricCard title="Operating margin" value={finance?.operatingMarginPct ?? 0} unit="%" icon={Percent} change="net profitability" status="info" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Daily revenue, gross profit and net profit">
          <div className="h-72"><ResponsiveContainer><AreaChart data={query.data?.daily ?? []}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><Tooltip /><Area dataKey="revenue" stroke="#1F006C" fill="#1F006C" fillOpacity={0.18} /><Area dataKey="grossProfit" stroke="#53B3CB" fill="#53B3CB" fillOpacity={0.16} /><Area dataKey="netProfit" stroke="#F9C22E" fill="#F9C22E" fillOpacity={0.18} /></AreaChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Cost controls: food, labor, waste">
          <div className="h-72"><ResponsiveContainer><BarChart data={query.data?.daily ?? []}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><Tooltip /><Bar dataKey="foodCostPct" fill="#F15946" /><Bar dataKey="laborCostPct" fill="#53B3CB" /><Bar dataKey="operatingMargin" fill="#1F006C" /></BarChart></ResponsiveContainer></div>
        </ChartCard>
      </div>
      <ChartCard title="AI finance controller">
        <div className="grid gap-3 md:grid-cols-2">
          {(query.data?.insights ?? []).map((insight) => (
            <div key={insight.title} className="rounded-lg border p-3 text-sm">
              <div className="font-semibold">{insight.title}</div>
              <p className="mt-1 text-muted-foreground">{insight.explanation}</p>
              <p className="mt-2 text-primary">{insight.action}</p>
            </div>
          ))}
        </div>
      </ChartCard>
      <DataTable data={pnlRows} columns={columns} />
    </div>
  );
}
