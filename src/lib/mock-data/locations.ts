import type { Location } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const baseHours = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({ day, open: "08:00", close: "22:00", isOpen: true }));

export const locations: Location[] = [
  {
    id: "loc-central-kitchen",
    businessId: DEMO_BUSINESS_ID,
    name: "Central Kitchen",
    address: "12 Market Street",
    city: "Bucharest",
    timezone: "Europe/Bucharest",
    openingHours: baseHours,
    createdAt: new Date().toISOString(),
  },
  {
    id: "loc-old-town-cafe",
    businessId: DEMO_BUSINESS_ID,
    name: "Old Town Cafe",
    address: "8 Old Town Sq",
    city: "Bucharest",
    timezone: "Europe/Bucharest",
    openingHours: baseHours,
    createdAt: new Date().toISOString(),
  },
];
