export async function mockDelay(ms = 500) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export function byBusinessAndLocation<T extends { businessId: string; locationId?: string }>(rows: T[], businessId: string, locationId?: string) {
  return rows.filter((row) => row.businessId === businessId && (!locationId || !row.locationId || row.locationId === locationId));
}
