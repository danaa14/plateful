import { clearWorkspace, exportWorkspaceJson, importWorkspaceJson, resetDemoData } from "@/lib/storage/db";
import { getSettings, saveSettings } from "@/lib/storage/repositories/settings-repository";

export async function getAppSettings() {
  return getSettings();
}

export async function updateAppSettings(values: Partial<Awaited<ReturnType<typeof getSettings>>>) {
  await saveSettings(values);
}

export async function resetDemoWorkspace() {
  await resetDemoData();
}

export async function clearLiveWorkspace() {
  await clearWorkspace();
}

export async function exportWorkspaceBackup() {
  return exportWorkspaceJson();
}

export async function importWorkspaceBackup(raw: string) {
  await importWorkspaceJson(raw);
}
