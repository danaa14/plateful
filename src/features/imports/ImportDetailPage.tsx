import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getImportDetail } from "@/lib/api/import-api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ImportDetailPage() {
  const { importId = "imp-1" } = useParams();
  const query = useQuery({ queryKey: ["import-detail", importId], queryFn: () => getImportDetail(importId) });
  const job = query.data;
  return (
    <div className="space-y-4">
      <PageHeader title={`Import ${importId}`} description="Import summary, quality and rollback controls" />
      <Card>
        <CardContent className="grid gap-2 pt-6 text-sm">
          <div>File: {job?.fileName}</div>
          <div>Data type: {job?.dataType}</div>
          <div>Quality score: {job?.qualityScore}%</div>
          <div>Rows imported: {job?.rowsImported}</div>
          <div>Status: {job?.status}</div>
          <div className="mt-2 flex gap-2"><Button variant="destructive">Rollback</Button><Button variant="outline">Download error report</Button></div>
        </CardContent>
      </Card>
    </div>
  );
}
