import { generateSalesForecast } from "@/lib/forecasting/forecasting-utils";
import { salesHistory } from "@/lib/mock-data/sales-history";

export const forecastItems = generateSalesForecast(salesHistory.slice(-45), 14);

export const forecastAccuracyHistory = Array.from({ length: 30 }).map((_, i) => ({
  day: i + 1,
  accuracy: 78 + (i % 6) * 2.4,
  mape: 12 - (i % 5) * 0.8,
}));
