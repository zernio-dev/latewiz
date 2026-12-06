"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { useState, useEffect, useLayoutEffect } from "react";
import { useAppStore, useAuthStore } from "@/stores";

function DocumentLanguage() {
  const language = useAppStore((state) => state.language);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return null;
}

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

export function Providers({ children }: { children: React.ReactNode }) {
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

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <HydrationGate>
          <DocumentLanguage />
          {children}
          <Toaster position="top-right" richColors closeButton />
        </HydrationGate>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
