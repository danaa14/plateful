import { addDays, formatISO } from "date-fns";
import type { ForecastItem, SalesHistoryRow } from "@/types";

export function calculateForecastConfidence(history: number[]) {
  if (!history.length) return 0;
  const mean = history.reduce((a, b) => a + b, 0) / history.length;
  const variance = history.reduce((acc, v) => acc + (v - mean) ** 2, 0) / history.length;
  const score = 100 - Math.min(55, variance * 2);
  return Math.max(45, Number(score.toFixed(1)));
}

export function generateSalesForecast(rows: SalesHistoryRow[], horizonDays: number): ForecastItem[] {
  const quantities = rows.map((r) => r.quantity);
  const base = quantities.reduce((a, b) => a + b, 0) / Math.max(1, quantities.length);
  const confidence = calculateForecastConfidence(quantities);
  return Array.from({ length: horizonDays }).map((_, i) => {
    const weekdayFactor = [0.94, 0.96, 1.0, 1.06, 1.14, 1.2, 1.08][(new Date().getDay() + i) % 7];
    const trend = 1 + Math.min(0.18, i * 0.012);
    const forecastQuantity = Number((base * weekdayFactor * trend).toFixed(2));
    return {
      id: `fc-sales-${i}`,
      forecastRunId: "run-latest",
      type: "sales",
      entityId: "revenue",
      date: formatISO(addDays(new Date(), i + 1), { representation: "date" }),
      forecastQuantity,
      lowerBound: Number((forecastQuantity * 0.86).toFixed(2)),
      upperBound: Number((forecastQuantity * 1.14).toFixed(2)),
      confidence,
      explanation: "Moving average + weekday factor + trend adjustment.",
    };
  });
}

export function calculateForecastAccuracy(forecast: number[], actual: number[]) {
  const len = Math.min(forecast.length, actual.length);
  if (!len) return 0;
  let acc = 0;
  for (let i = 0; i < len; i += 1) {
    const err = Math.abs(actual[i] - forecast[i]) / Math.max(1, actual[i]);
    acc += 1 - err;
  }
  return Number(((acc / len) * 100).toFixed(2));
}

export function calculateMAPE(forecast: number[], actual: number[]) {
  const len = Math.min(forecast.length, actual.length);
  if (!len) return 0;
  let totalError = 0;
  for (let i = 0; i < len; i += 1) {
    totalError += Math.abs((actual[i] - forecast[i]) / Math.max(1, actual[i]));
  }
  const mape = totalError / len;
  return Number((mape * 100).toFixed(2));
}

export function calculateBias(forecast: number[], actual: number[]) {
  const len = Math.min(forecast.length, actual.length);
  if (!len) return 0;
  return Number((forecast.slice(0, len).reduce((a, f, i) => a + (f - actual[i]), 0) / len).toFixed(2));
}

export const generateMenuItemForecast = generateSalesForecast;
export const generateIngredientForecast = generateSalesForecast;
