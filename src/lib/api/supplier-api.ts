import type { Supplier } from "@/types";
import { getSuppliers as getSuppliersRepo, upsertSuppliers } from "@/lib/storage/repositories/supplier-repository";

export async function getSuppliers() {
  return getSuppliersRepo();
}

export async function saveSupplier(supplier: Supplier) {
  await upsertSuppliers([supplier]);
  return supplier;
}
