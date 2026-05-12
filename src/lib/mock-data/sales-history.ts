import { subDays, formatISO } from "date-fns";
import type { SalesHistoryRow } from "@/types";
import { menuItems } from "@/lib/mock-data/menu-items";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

export const salesHistory: SalesHistoryRow[] = Array.from({ length: 90 }).flatMap((_, dayIndex) => {
  const date = subDays(new Date(), 90 - dayIndex);
  return menuItems.slice(0, 10).map((item, i) => {
    const quantity = Math.round(8 + (i % 4) * 3 + (dayIndex % 7) * 1.4);
    return {
      id: `sale-${dayIndex}-${item.id}`,
      businessId: DEMO_BUSINESS_ID,
      locationId: item.locationId,
      date: formatISO(date, { representation: "date" }),
      menuItemId: item.id,
      quantity,
      revenue: Number((quantity * item.sellingPrice).toFixed(2)),
    };
  });
});
