import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useEffect, type PropsWithChildren } from "react";
import { initializeDemoData, loadWorkspace } from "@/lib/storage/db";
import { useBusinessStore } from "@/stores/business-store";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: PropsWithChildren) {
  const setAppMode = useBusinessStore((s) => s.setAppMode);

  useEffect(() => {
    (async () => {
      const workspace = await loadWorkspace();
      if (!workspace.initialized) {
        await initializeDemoData();
      }
      const latest = await loadWorkspace();
      setAppMode(latest.mode);
    })();
  }, [setAppMode]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
