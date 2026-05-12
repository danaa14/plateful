import { LayoutDashboard, Upload, Radar, Boxes, ChefHat, UtensilsCrossed, Truck, ShoppingCart, BarChart3, Calculator, Bell, Building2, Users2, Settings, CreditCard } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

const items = [
  ["Dashboard", "/app/dashboard", LayoutDashboard],
  ["Import Center", "/app/imports", Upload],
  ["Forecasting", "/app/forecasting", Radar],
  ["Inventory", "/app/inventory", Boxes],
  ["Recipes", "/app/recipes", ChefHat],
  ["Menu", "/app/menu", UtensilsCrossed],
  ["Suppliers", "/app/suppliers", Truck],
  ["Orders", "/app/orders", ShoppingCart],
  ["Analytics", "/app/analytics", BarChart3],
  ["Finance", "/app/finance", Calculator],
  ["Alerts", "/app/alerts", Bell],
  ["Locations", "/app/locations", Building2],
  ["Team", "/app/team", Users2],
  ["Settings", "/app/settings", Settings],
  ["Billing", "/app/billing", CreditCard],
] as const;

export function Sidebar() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  return (
    <aside className={cn("hidden border-r bg-primary text-primary-foreground md:block", collapsed ? "w-20" : "w-64")}>
      <div className="flex h-16 items-center px-4 text-lg font-semibold">{collapsed ? "P" : "Plateful"}</div>
      <nav className="space-y-1 px-2 py-2">
        {items.map(([label, to, Icon]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white",
                isActive && "bg-white text-primary",
              )
            }
          >
            <Icon className="h-4 w-4" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
