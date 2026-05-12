import { useParams } from "react-router-dom";
import { ModulePlaceholder } from "@/features/shared/ModulePlaceholder";

export function EntityDetailPlaceholder({ title, paramKey }: { title: string; paramKey: string }) {
  const params = useParams();
  return <ModulePlaceholder title={`${title} Detail`} description={`Viewing ${paramKey}: ${params[paramKey] ?? "-"}`} />;
}
