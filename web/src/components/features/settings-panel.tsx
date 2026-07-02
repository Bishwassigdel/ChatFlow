"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Keyboard, Palette, Zap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/store/chat-store";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ["⌘", "K"], desc: "Command palette" },
  { keys: ["⌘", "Enter"], desc: "Send message" },
  { keys: ["⌘", "N"], desc: "New conversation" },
  { keys: ["⌘", "/"], desc: "Focus input" },
];

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const onboardingComplete = useChatStore((s) => s.onboardingComplete);
  const setOnboardingComplete = useChatStore((s) => s.setOnboardingComplete);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl glass-strong border border-white/10 shadow-2xl"
            role="dialog"
            aria-label="Settings"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2 className="text-xl font-semibold">Settings</h2>
                <p className="text-sm text-muted-foreground">Customize your experience</p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="custom-scrollbar max-h-[60vh] overflow-y-auto p-6 space-y-6">
              <Section icon={<Palette className="h-4 w-4" />} title="Appearance">
                <p className="text-sm text-muted-foreground">
                  Theme can be changed from the profile menu or command palette.
                </p>
              </Section>

              <Section icon={<Keyboard className="h-4 w-4" />} title="Keyboard shortcuts">
                <div className="space-y-2">
                  {SHORTCUTS.map((s) => (
                    <div key={s.desc} className="flex items-center justify-between rounded-xl glass px-4 py-2.5">
                      <span className="text-sm">{s.desc}</span>
                      <div className="flex gap-1">
                        {s.keys.map((k) => (
                          <kbd key={k} className="rounded bg-white/5 px-2 py-0.5 font-mono text-xs">
                            {k}
                          </kbd>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              <Section icon={<Zap className="h-4 w-4" />} title="Performance">
                <p className="text-sm text-muted-foreground">
                  GPU-accelerated animations with reduced motion support enabled automatically.
                </p>
              </Section>

              <Section icon={<Sparkles className="h-4 w-4" />} title="Onboarding">
                <Button
                  variant="outline"
                  onClick={() => {
                    setOnboardingComplete(false);
                    onClose();
                  }}
                >
                  Restart onboarding tour
                </Button>
                {onboardingComplete && (
                  <p className="mt-2 text-xs text-muted-foreground">Tour completed</p>
                )}
              </Section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm font-medium">
        <span className="text-violet-400">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}
