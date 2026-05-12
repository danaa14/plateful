import { getAnalyticsData } from "@/lib/api/analytics-api";

export async function getFinanceData(params: { businessId: string; locationId: string }) {
  const analytics = await getAnalyticsData(params);
  return {
    finance: analytics.finance,
    daily: analytics.daily,
    insights: analytics.insights.filter((insight) => insight.title.toLowerCase().includes("cost") || insight.title.toLowerCase().includes("margin") || insight.title.toLowerCase().includes("delivery") || insight.severity === "Critical"),
    dishPerformance: analytics.dishPerformance,
  };
}
