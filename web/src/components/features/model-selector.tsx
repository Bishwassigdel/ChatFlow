"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Bot } from "lucide-react";
import type { AIModel } from "@/types/chat";
import { useChatStore } from "@/store/chat-store";
import { cn } from "@/lib/utils";

const MODELS: { id: AIModel; name: string; desc: string }[] = [
  { id: "gpt-4o", name: "GPT-4o", desc: "Most capable" },
  { id: "claude-3.5", name: "Claude 3.5", desc: "Best for writing" },
  { id: "gemini-pro", name: "Gemini Pro", desc: "Fast & versatile" },
  { id: "llama-3", name: "Llama 3", desc: "Open source" },
];

export function ModelSelector() {
  const selectedModel = useChatStore((s) => s.selectedModel);
  const setSelectedModel = useChatStore((s) => s.setSelectedModel);
  const [open, setOpen] = useState(false);

  const current = MODELS.find((m) => m.id === selectedModel) ?? MODELS[0];

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl glass px-3 py-2 text-sm"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select AI model"
      >
        <Bot className="h-4 w-4 text-violet-400" />
        <span className="hidden sm:inline">{current.name}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl glass-strong border border-white/10 shadow-2xl"
              role="listbox"
            >
              {MODELS.map((model) => (
                <button
                  key={model.id}
                  role="option"
                  aria-selected={model.id === selectedModel}
                  onClick={() => {
                    setSelectedModel(model.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full flex-col px-4 py-3 text-left text-sm transition-colors hover:bg-white/10",
                    model.id === selectedModel && "bg-violet-500/10"
                  )}
                >
                  <span className="font-medium">{model.name}</span>
                  <span className="text-xs text-muted-foreground">{model.desc}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
