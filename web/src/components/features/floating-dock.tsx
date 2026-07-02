"use client";

import { motion } from "framer-motion";
import {
  Command,
  MessageSquarePlus,
  Moon,
  Settings,
  Sparkles,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { useChatStore } from "@/store/chat-store";

interface FloatingDockProps {
  onOpenCommand: () => void;
  onOpenSettings: () => void;
}

export function FloatingDock({ onOpenCommand, onOpenSettings }: FloatingDockProps) {
  const createConversation = useChatStore((s) => s.createConversation);
  const { setTheme, resolvedTheme } = useTheme();

  const items = [
    {
      icon: MessageSquarePlus,
      label: "New chat",
      action: () => void createConversation(),
    },
    {
      icon: Command,
      label: "Command palette",
      action: onOpenCommand,
    },
    {
      icon: Sparkles,
      label: "Quick action",
      action: () => toast.success("Quick action triggered"),
    },
    {
      icon: Moon,
      label: "Toggle theme",
      action: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    },
    {
      icon: Settings,
      label: "Settings",
      action: onOpenSettings,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1, type: "spring", stiffness: 200, damping: 25 }}
      className="fixed bottom-6 left-1/2 z-30 hidden -translate-x-1/2 md:flex"
    >
      <div className="flex items-center gap-1 rounded-2xl glass-strong border border-white/10 px-2 py-2 shadow-2xl backdrop-blur-xl">
        {items.map((item, i) => (
          <motion.button
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 + i * 0.05 }}
            whileHover={{ y: -4, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={item.action}
            className="group relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-white/10"
            aria-label={item.label}
          >
            <item.icon className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground" />
            <span className="pointer-events-none absolute -top-10 rounded-lg bg-black/80 px-2 py-1 text-xs opacity-0 transition-opacity group-hover:opacity-100">
              {item.label}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
