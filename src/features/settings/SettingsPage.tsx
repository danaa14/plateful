import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearLiveWorkspace, exportWorkspaceBackup, getAppSettings, importWorkspaceBackup, resetDemoWorkspace, updateAppSettings } from "@/lib/api/settings-api";
import { toast } from "sonner";

export function SettingsPage() {
  const queryClient = useQueryClient();
  const settingsQuery = useQuery({ queryKey: ["settings"], queryFn: getAppSettings });
  const [form, setForm] = useState({
    forecastHorizonDays: 14,
    lowConfidenceThreshold: 65,
    foodCostThreshold: 35,
    marginThreshold: 60,
    safetyStockPercentage: 15,
  });

  const effective = settingsQuery.data ?? form;
  const saveMutation = useMutation({
    mutationFn: () => updateAppSettings(form),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Settings saved and connected workflows will use the new values.");
    },
  });

  const resetMutation = useMutation({
    mutationFn: resetDemoWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Demo data reset.");
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearLiveWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Workspace cleared. You can now import live data.");
    },
  });

  const updateNumber = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: Number(value) }));
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Persist business, forecast, import, notification and backup settings." />
      <Card>
        <CardHeader><CardTitle>Forecast and alert thresholds</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {Object.entries(effective).map(([key, value]) => (
            <label key={key} className="space-y-1 text-sm">
              <span className="font-medium">{key.replace(/([A-Z])/g, " $1")}</span>
              <Input type="number" defaultValue={value} onChange={(e) => updateNumber(key as keyof typeof form, e.target.value)} />
            </label>
          ))}
          <div className="md:col-span-2"><Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>Save settings</Button></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Workspace data</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => resetMutation.mutate()}>Reset demo data</Button>
          <Button variant="outline" onClick={() => clearMutation.mutate()}>Start empty workspace</Button>
          <Button
            variant="outline"
            onClick={async () => {
              const raw = await exportWorkspaceBackup();
              const blob = new Blob([raw], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "plateful-workspace-backup.json";
              a.click();
              URL.revokeObjectURL(url);
              toast.success("Workspace backup exported.");
            }}
          >
            Export workspace backup
          </Button>
          <label className="inline-flex cursor-pointer items-center rounded-md border px-3 py-2 text-sm">
            Import workspace backup
            <input
              className="hidden"
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                await importWorkspaceBackup(await file.text());
                queryClient.invalidateQueries();
                toast.success("Workspace backup imported.");
              }}
            />
          </label>
        </CardContent>
      </Card>
    </div>
  );
}
