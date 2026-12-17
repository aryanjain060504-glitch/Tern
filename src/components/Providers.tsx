"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { onWakingChange } from "@/lib/api";
import { AuthProvider } from "@/lib/auth";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      })
  );
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    return onWakingChange(setWaking);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {waking && (
          <div
            role="status"
            aria-live="polite"
            className="border-b border-line bg-warning-bg px-4 py-2 text-center text-sm text-warning"
          >
            Waking up the server, this can take about a minute
          </div>
        )}
        {children}
      </AuthProvider>
    </QueryClientProvider>
  );
}
