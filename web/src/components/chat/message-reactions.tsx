"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { MessageReaction } from "@/types/chat";

const QUICK_REACTIONS = ["👍", "❤️", "🔥", "✨", "🎉"];

interface MessageReactionsProps {
  reactions?: MessageReaction[];
  onReact: (emoji: string) => void;
}

export function MessageReactions({ reactions = [], onReact }: MessageReactionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {reactions.map((r) => (
        <motion.button
          key={r.emoji}
          layout
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onReact(r.emoji)}
          className={cn(
            "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs glass",
            r.active && "ring-1 ring-violet-400/50"
          )}
        >
          {r.emoji}
          <span className="text-muted-foreground">{r.count}</span>
        </motion.button>
      ))}

      <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        {QUICK_REACTIONS.filter((e) => !reactions.some((r) => r.emoji === e)).map((emoji) => (
          <motion.button
            key={emoji}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onReact(emoji)}
            className="rounded-full p-1 text-sm hover:bg-white/10"
            aria-label={`React with ${emoji}`}
          >
            {emoji}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
