import type { Business } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

export const businesses: Business[] = [
  {
    id: DEMO_BUSINESS_ID,
    name: "Plateful Demo Bistro",
    type: "Restaurant",
    country: "Romania",
    currency: "EUR",
    timezone: "Europe/Bucharest",
    createdAt: new Date().toISOString(),
  },
];
