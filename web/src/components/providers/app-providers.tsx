"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange={false}
    >
      <AuthProvider>{children}</AuthProvider>
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "glass-strong border border-white/10 rounded-2xl shadow-2xl",
            title: "text-foreground font-medium",
            description: "text-muted-foreground",
          },
        }}
        richColors
        closeButton
      />
    </NextThemesProvider>
  );
}
