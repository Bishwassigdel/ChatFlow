"use client";

import { motion } from "framer-motion";

export function TypingCursor() {
  return (
    <motion.span
      className="ml-0.5 inline-block h-4 w-0.5 rounded-full bg-violet-400"
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 0.8, repeat: Infinity }}
      aria-hidden
    />
  );
}

export function ThinkingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="flex items-center gap-3 px-2 py-4"
      role="status"
      aria-label="AI is thinking"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20">
        <motion.div
          className="h-4 w-4 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </div>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full bg-violet-400/60"
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
        <span className="ml-2 text-sm text-muted-foreground">Thinking...</span>
      </div>
    </motion.div>
  );
}
