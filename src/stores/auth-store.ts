import { create } from "zustand";

type AuthState = {
  isAuthenticated: boolean;
  userId: string;
  authUser: { id: string; name: string; email: string };
  onboardingCompleted: boolean;
  login: () => void;
  logout: () => void;
  setOnboardingCompleted: (completed: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: true,
  userId: "user-1",
  authUser: { id: "user-1", name: "Team Member 1", email: "member1@plateful.app" },
  onboardingCompleted: false,
  login: () => set({ isAuthenticated: true }),
  logout: () => set({ isAuthenticated: false }),
  setOnboardingCompleted: (onboardingCompleted) => set({ onboardingCompleted }),
}));
