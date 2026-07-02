"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Bell } from "lucide-react";
import { AnimatedBackground } from "@/components/background/animated-background";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ChatArea } from "@/components/chat/chat-area";
import { ChatInput } from "@/components/chat/chat-input";
import { CommandPalette } from "@/components/features/command-palette";
import { SettingsPanel } from "@/components/features/settings-panel";
import { NotificationCenter } from "@/components/features/notification-center";
import { FloatingDock } from "@/components/features/floating-dock";
import { OnboardingTour } from "@/components/features/onboarding-tour";
import { LandingLoader } from "@/components/layout/landing-loader";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/store/chat-store";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

const CursorGlow = dynamic(
  () => import("@/components/layout/cursor-glow").then((m) => m.CursorGlow),
  { ssr: false }
);

export function AppShell() {
  const [loaded, setLoaded] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const createConversation = useChatStore((s) => s.createConversation);

  const handleLoadComplete = useCallback(() => setLoaded(true), []);

  useKeyboardShortcuts({
    "mod+k": () => setCommandOpen(true),
    "mod+n": () => { void createConversation(); },
  });

  return (
    <>
      {!loaded && <LandingLoader onComplete={handleLoadComplete} />}

      <AnimatedBackground />
      <CursorGlow />

      <div className="relative flex h-screen overflow-hidden">
        <Sidebar />

        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top bar actions */}
          <div className="absolute right-4 top-4 z-30 flex gap-2">
            <Button
              variant="glass"
              size="icon-sm"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </Button>
            <Button
              variant="glass"
              size="icon-sm"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex"
              aria-label="Open command palette"
            >
              <kbd className="font-mono text-xs">⌘K</kbd>
            </Button>
          </div>

          <ChatArea />
          <ChatInput />
        </div>
      </div>

      <FloatingDock
        onOpenCommand={() => setCommandOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <NotificationCenter open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <OnboardingTour />
    </>
  );
}
