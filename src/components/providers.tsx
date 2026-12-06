"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores";

function HydrationGate({ children }: { children: React.ReactNode }) {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Wait for both mount and hydration to prevent flash
  if (!mounted || !hasHydrated) {
    return null;
  }

  return <>{children}</>;
}

function SessionQueryProvider({
  children,
  sessionVersion,
}: {
  children: React.ReactNode;
  sessionVersion: number;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  useEffect(() => {
    return () => {
      if (useAuthStore.getState().sessionVersion !== sessionVersion) {
        queryClient.clear();
      }
    };
  }, [queryClient, sessionVersion]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <HydrationGate>
        <SessionQueryProvider key={sessionVersion} sessionVersion={sessionVersion}>
          {children}
        </SessionQueryProvider>
      </HydrationGate>
      <Toaster position="top-right" richColors closeButton />
    </ThemeProvider>
  );
}
