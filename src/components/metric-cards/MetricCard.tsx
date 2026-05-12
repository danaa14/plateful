import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function MetricCard({ title, value, unit, icon: Icon, change, status = "default", description, loading }: { title: string; value: string | number; unit?: string; icon: LucideIcon; change?: string; status?: "default" | "warning" | "critical" | "info" | "success"; description?: string; loading?: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xs text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="flex items-end gap-1 text-2xl font-semibold">
            {value}
            {unit && <span className="pb-1 text-sm text-muted-foreground">{unit}</span>}
          </div>
        )}
        <div className="mt-2 flex items-center gap-2">
          {change && <Badge variant={status}>{change}</Badge>}
          {description && <span className="text-xs text-muted-foreground">{description}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
