import { create } from "zustand";
import { DEFAULT_LOCATION_ID, DEMO_BUSINESS_ID } from "@/lib/constants";

type BusinessStore = {
  businessId: string;
  locationId: string;
  selectedDateRange: { from: string; to: string };
  appMode: "demo" | "live";
  setLocationId: (locationId: string) => void;
  setSelectedDateRange: (range: { from: string; to: string }) => void;
  setAppMode: (mode: "demo" | "live") => void;
};

export const useBusinessStore = create<BusinessStore>((set) => ({
  businessId: DEMO_BUSINESS_ID,
  locationId: DEFAULT_LOCATION_ID,
  selectedDateRange: {
    from: new Date(Date.now() - 7 * 86_400_000).toISOString(),
    to: new Date().toISOString(),
  },
  appMode: "demo",
  setLocationId: (locationId) => set({ locationId }),
  setSelectedDateRange: (selectedDateRange) => set({ selectedDateRange }),
  setAppMode: (appMode) => set({ appMode }),
}));
