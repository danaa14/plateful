import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getSettings() {
  const db = await loadWorkspace();
  return db.settings;
}

export async function saveSettings(next: Partial<Awaited<ReturnType<typeof getSettings>>>) {
  await updateWorkspace((prev) => ({ ...prev, settings: { ...prev.settings, ...next } }));
}
