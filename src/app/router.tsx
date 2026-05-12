import { Navigate, createBrowserRouter } from "react-router-dom";
import { App } from "@/app/App";
import { AppShell } from "@/components/layout/AppShell";
import { useAuthStore } from "@/stores/auth-store";
import { LoginPage } from "@/features/auth/LoginPage";
import { SignupPage } from "@/features/auth/SignupPage";
import { OnboardingPage } from "@/features/onboarding/OnboardingPage";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { ImportsPage } from "@/features/imports/ImportsPage";
import { ImportDetailPage } from "@/features/imports/ImportDetailPage";
import { ForecastingPage } from "@/features/forecasting/ForecastingPage";
import { InventoryPage } from "@/features/inventory/InventoryPage";
import { RecipesPage } from "@/features/recipes/RecipesPage";
import { MenuPage } from "@/features/menu/MenuPage";
import { SuppliersPage } from "@/features/suppliers/SuppliersPage";
import { OrdersPage } from "@/features/orders/OrdersPage";
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage";
import { FinancePage } from "@/features/finance/FinancePage";
import { AlertsPage } from "@/features/alerts/AlertsPage";
import { LocationsPage } from "@/features/locations/LocationsPage";
import { TeamPage } from "@/features/team/TeamPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { BillingPage } from "@/features/billing/BillingPage";
import { EntityDetailPlaceholder } from "@/features/shared/EntityDetailPlaceholder";
import type { ReactNode } from "react";

function RootRedirect() {
  const isAuth = useAuthStore.getState().isAuthenticated;
  return <Navigate to={isAuth ? "/app/dashboard" : "/login"} replace />;
}

function Protected({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore.getState().isAuthenticated;
  if (!isAuth) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <RootRedirect /> },
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },
      { path: "onboarding", element: <OnboardingPage /> },
      {
        path: "app",
        element: (
          <Protected>
            <AppShell />
          </Protected>
        ),
        children: [
          { path: "dashboard", element: <DashboardPage /> },
          { path: "imports", element: <ImportsPage /> },
          { path: "imports/:importId", element: <ImportDetailPage /> },
          { path: "forecasting", element: <ForecastingPage /> },
          { path: "forecasting/runs/:runId", element: <EntityDetailPlaceholder title="Forecast Run" paramKey="runId" /> },
          { path: "inventory", element: <InventoryPage /> },
          { path: "inventory/:itemId", element: <EntityDetailPlaceholder title="Inventory Item" paramKey="itemId" /> },
          { path: "recipes", element: <RecipesPage /> },
          { path: "recipes/:recipeId", element: <EntityDetailPlaceholder title="Recipe" paramKey="recipeId" /> },
          { path: "menu", element: <MenuPage /> },
          { path: "menu/:menuItemId", element: <EntityDetailPlaceholder title="Menu Item" paramKey="menuItemId" /> },
          { path: "suppliers", element: <SuppliersPage /> },
          { path: "suppliers/:supplierId", element: <EntityDetailPlaceholder title="Supplier" paramKey="supplierId" /> },
          { path: "orders", element: <OrdersPage /> },
          { path: "orders/:orderId", element: <EntityDetailPlaceholder title="Order" paramKey="orderId" /> },
          { path: "analytics", element: <AnalyticsPage /> },
          { path: "finance", element: <FinancePage /> },
          { path: "alerts", element: <AlertsPage /> },
          { path: "locations", element: <LocationsPage /> },
          { path: "locations/:locationId", element: <EntityDetailPlaceholder title="Location" paramKey="locationId" /> },
          { path: "team", element: <TeamPage /> },
          { path: "settings", element: <SettingsPage /> },
          { path: "billing", element: <BillingPage /> },
        ],
      },
    ],
  },
]);
