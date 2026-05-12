import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ModulePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-4">
      <PageHeader title={title} description={description} />
      <Card>
        <CardContent className="pt-6">
          <p className="mb-3 text-sm text-muted-foreground">This module is wired and ready for backend integrations, workflows, and role-based actions.</p>
          <div className="flex gap-2">
            <Button size="sm">Create</Button>
            <Button variant="outline" size="sm">Export CSV</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
