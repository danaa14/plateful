import type { ImportJob } from "@/types";
import { loadWorkspace, updateWorkspace } from "@/lib/storage/db";

export async function getImportJobs() {
  const db = await loadWorkspace();
  return [...db.imports].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export async function getImportJob(importId: string) {
  const db = await loadWorkspace();
  return db.imports.find((i) => i.id === importId);
}

export async function saveImportJob(job: ImportJob) {
  await updateWorkspace((prev) => ({ ...prev, imports: [job, ...prev.imports] }));
}

export async function markImportRolledBack(importId: string) {
  await updateWorkspace((prev) => ({
    ...prev,
    imports: prev.imports.map((i) => (i.id === importId ? { ...i, status: "Failed" } : i)),
  }));
}
