import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type BadgeVariant = "default" | "warning" | "critical" | "info" | "success";

export function Badge({ className, variant = "default", ...props }: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        variant === "default" && "bg-muted text-muted-foreground",
        variant === "warning" && "bg-warning text-warning-foreground",
        variant === "critical" && "bg-destructive text-destructive-foreground",
        variant === "info" && "bg-secondary text-secondary-foreground",
        variant === "success" && "bg-success text-success-foreground",
        className,
      )}
      {...props}
    />
  );
}
