import type { Alert } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getAlerts(params: { businessId: string; locationId?: string }) {
  const db = await loadWorkspace();
  return db.alerts.filter((a) => a.businessId === params.businessId && (!params.locationId || a.locationId === params.locationId));
}

export async function setAlerts(alerts: Alert[]) {
  await updateWorkspace((prev) => ({ ...prev, alerts }));
}

export async function updateAlertStatus(id: string, status: Alert["status"]) {
  await updateWorkspace((prev) => ({ ...prev, alerts: prev.alerts.map((a) => (a.id === id ? { ...a, status } : a)) }));
}
