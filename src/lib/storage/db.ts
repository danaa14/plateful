import type { Alert, Business, ForecastItem, ForecastRun, ImportJob, InventoryItem, MenuItem, PurchaseOrder, Recipe, SalesHistoryRow, Supplier, WasteEntry } from "@/types";
import { businesses } from "@/lib/mock-data/businesses";
import { locations } from "@/lib/mock-data/locations";
import { users } from "@/lib/mock-data/users";
import { salesHistory } from "@/lib/mock-data/sales-history";
import { inventoryItems } from "@/lib/mock-data/inventory-items";
import { menuItems } from "@/lib/mock-data/menu-items";
import { recipes } from "@/lib/mock-data/recipes";
import { suppliers } from "@/lib/mock-data/suppliers";
import { purchaseOrders } from "@/lib/mock-data/purchase-orders";
import { alerts } from "@/lib/mock-data/alerts";
import { wasteEntries } from "@/lib/mock-data/waste";
import { forecastItems } from "@/lib/mock-data/forecasts";

const STORAGE_KEY = "plateful_workspace_v1";

export type WorkspaceData = {
  initialized: boolean;
  mode: "demo" | "live";
  businesses: Business[];
  locations: typeof locations;
  users: typeof users;
  sales: SalesHistoryRow[];
  imports: ImportJob[];
  inventory: InventoryItem[];
  menuItems: MenuItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  forecastRuns: ForecastRun[];
  forecastItems: ForecastItem[];
  alerts: Alert[];
  wasteEntries: WasteEntry[];
  settings: {
    safetyStockPercentage: number;
    forecastHorizonDays: number;
    lowConfidenceThreshold: number;
    foodCostThreshold: number;
    marginThreshold: number;
  };
};

const defaultData: WorkspaceData = {
  initialized: false,
  mode: "demo",
  businesses,
  locations,
  users,
  sales: salesHistory,
  imports: [],
  inventory: inventoryItems,
  menuItems,
  recipes,
  suppliers,
  purchaseOrders,
  forecastRuns: [{ id: "run-initial", businessId: businesses[0].id, locationId: locations[0].id, horizonDays: 14, createdAt: new Date().toISOString() }],
  forecastItems,
  alerts,
  wasteEntries,
  settings: {
    safetyStockPercentage: 15,
    forecastHorizonDays: 14,
    lowConfidenceThreshold: 65,
    foodCostThreshold: 35,
    marginThreshold: 60,
  },
};

function safeParse(raw: string | null): WorkspaceData | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WorkspaceData;
  } catch {
    return null;
  }
}

export async function loadWorkspace(): Promise<WorkspaceData> {
  const parsed = safeParse(localStorage.getItem(STORAGE_KEY));
  return parsed ?? defaultData;
}

export async function saveWorkspace(data: WorkspaceData): Promise<void> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export async function updateWorkspace(updater: (prev: WorkspaceData) => WorkspaceData): Promise<WorkspaceData> {
  const prev = await loadWorkspace();
  const next = updater(prev);
  await saveWorkspace(next);
  return next;
}

export async function initializeDemoData(): Promise<void> {
  await saveWorkspace({ ...defaultData, initialized: true, mode: "demo" });
}

export async function clearWorkspace(): Promise<void> {
  await saveWorkspace({ ...defaultData, initialized: true, mode: "live", sales: [], inventory: [], menuItems: [], recipes: [], suppliers: [], purchaseOrders: [], imports: [], forecastRuns: [], forecastItems: [], alerts: [], wasteEntries: [] });
}

export async function resetDemoData(): Promise<void> {
  await initializeDemoData();
}

export async function exportWorkspaceJson(): Promise<string> {
  const data = await loadWorkspace();
  return JSON.stringify(data, null, 2);
}

export async function importWorkspaceJson(raw: string): Promise<void> {
  const parsed = JSON.parse(raw) as WorkspaceData;
  await saveWorkspace(parsed);
}
