import type { User } from "@/types";
import { DEMO_BUSINESS_ID } from "@/lib/constants";

const roles: User["role"][] = ["owner", "admin", "manager", "chef", "purchaser", "accountant", "viewer", "manager"];

export const users: User[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `user-${i + 1}`,
  businessId: DEMO_BUSINESS_ID,
  name: `Team Member ${i + 1}`,
  email: `member${i + 1}@plateful.app`,
  role: roles[i],
  locationIds: i % 2 ? ["loc-old-town-cafe"] : ["loc-central-kitchen", "loc-old-town-cafe"],
  status: "active",
  lastActiveAt: new Date(Date.now() - i * 3600_000).toISOString(),
}));
