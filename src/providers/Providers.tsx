"use client";

import { TRPCReactProvider } from "@/trpc/react";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <TRPCReactProvider>
        <TooltipProvider delayDuration={300}>
          {children}
          <Toaster
            position="bottom-right"
            richColors
            closeButton
            expand={false}
            toastOptions={{
              duration: 4000,
              classNames: {
                toast:
                  "font-sans text-sm rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] shadow-lg",
                title: "font-medium",
                description: "text-[var(--text-secondary)]",
                actionButton:
                  "bg-[var(--green-400)] text-[var(--text-inverse)] rounded-lg px-3 py-1 text-xs font-medium",
                cancelButton:
                  "bg-[var(--surface-4)] text-[var(--text-secondary)] rounded-lg px-3 py-1 text-xs",
                closeButton:
                  "bg-[var(--surface-3)] border-[var(--surface-5)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]",
              },
            }}
          />
        </TooltipProvider>
      </TRPCReactProvider>
    </ThemeProvider>
  );
}