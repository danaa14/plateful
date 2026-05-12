import { LayoutDashboard, Radar, Boxes, ShoppingCart, Bell } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const mobileItems = [
  ["Dashboard", "/app/dashboard", LayoutDashboard],
  ["Forecast", "/app/forecasting", Radar],
  ["Inventory", "/app/inventory", Boxes],
  ["Orders", "/app/orders", ShoppingCart],
  ["Alerts", "/app/alerts", Bell],
] as const;

export function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-5 border-t bg-background p-2 md:hidden">
      {mobileItems.map(([label, to, Icon]) => (
        <NavLink key={to} to={to} className={({ isActive }) => cn("flex flex-col items-center gap-1 rounded-md py-1 text-[11px] text-muted-foreground", isActive && "text-primary")}>
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
