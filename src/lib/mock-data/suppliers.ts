import type { Supplier } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const names = ["FreshMeat Supply", "GreenFarm Produce", "Daily Dairy", "Baker’s Line", "BeverageHub", "DryGoods Market", "Ocean Catch", "Local Herbs", "Packaging Pro", "Coffee Roasters Co."];

export const suppliers: Supplier[] = names.map((name, i) => ({
  id: `sup-${i + 1}`,
  businessId: DEMO_BUSINESS_ID,
  name,
  contactPerson: `Contact ${i + 1}`,
  email: `contact${i + 1}@supplier.com`,
  phone: `+40 700 000 ${100 + i}`,
  whatsapp: `+40 700 000 ${100 + i}`,
  deliveryDays: ["Mon", "Wed", "Fri"],
  leadTimeDays: (i % 3) + 1,
  minimumOrderAmount: 80 + i * 20,
  reliability: 82 + (i % 5) * 3,
  status: "Active",
}));
