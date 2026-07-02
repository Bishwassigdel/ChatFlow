"use client";

import { motion } from "framer-motion";
import { Menu, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Conversation } from "@/types/chat";
import { useChatStore } from "@/store/chat-store";
import { ModelSelector } from "@/components/features/model-selector";

interface ChatHeaderProps {
  conversation: Conversation;
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
  const setSidebarOpen = useChatStore((s) => s.setSidebarOpen);

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass flex items-center gap-4 border-b border-white/10 px-4 py-4 md:px-6"
    >
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1 min-w-0">
        <h1 className="truncate text-lg font-semibold tracking-tight">
          {conversation.title}
        </h1>
        <p className="text-xs text-muted-foreground">
          {conversation.messages.length} messages
        </p>
      </div>

      <ModelSelector />

      <Button variant="ghost" size="icon-sm" aria-label="Settings">
        <Settings2 className="h-4 w-4" />
      </Button>
    </motion.header>
  );
}
