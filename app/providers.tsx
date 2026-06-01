"use client";

import { StoreProvider } from "@/lib/store";
import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      {children}
      <Toaster position="top-center" richColors />
    </StoreProvider>
  );
}
