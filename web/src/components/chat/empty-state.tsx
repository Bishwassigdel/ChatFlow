"use client";

import { motion } from "framer-motion";
import {
  Code2,
  Lightbulb,
  MessageSquare,
  PenLine,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/store/chat-store";

const FLOATING_ICONS = [
  { Icon: Code2, color: "text-violet-400", delay: 0 },
  { Icon: Lightbulb, color: "text-amber-400", delay: 0.5 },
  { Icon: PenLine, color: "text-cyan-400", delay: 1 },
  { Icon: Zap, color: "text-fuchsia-400", delay: 1.5 },
];

const CARDS = [
  { title: "Write", desc: "Draft emails, essays, and stories", icon: PenLine },
  { title: "Code", desc: "Generate and debug code", icon: Code2 },
  { title: "Analyze", desc: "Summarize and extract insights", icon: Lightbulb },
  { title: "Create", desc: "Brainstorm creative ideas", icon: Sparkles },
];

interface EmptyStateProps {
  compact?: boolean;
}

export function EmptyState({ compact = false }: EmptyStateProps) {
  const createConversation = useChatStore((s) => s.createConversation);

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 ring-1 ring-white/10"
        >
          <MessageSquare className="h-8 w-8 text-violet-400" />
        </motion.div>
        <p className="text-muted-foreground">Start a conversation below</p>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      {/* Floating illustration */}
      <div className="relative mb-10">
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-violet-500/30 to-cyan-500/30 blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        <motion.div
          className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-2xl shadow-violet-500/30"
          animate={{ y: [0, -12, 0], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Sparkles className="h-14 w-14 text-white" />
        </motion.div>

        {/* Floating icons */}
        {FLOATING_ICONS.map(({ Icon, color, delay }, i) => {
          const angle = (i / FLOATING_ICONS.length) * Math.PI * 2;
          const radius = 80;
          return (
            <motion.div
              key={i}
              className={`absolute flex h-10 w-10 items-center justify-center rounded-2xl glass ${color}`}
              style={{
                left: `calc(50% + ${Math.cos(angle) * radius}px - 20px)`,
                top: `calc(50% + ${Math.sin(angle) * radius}px - 20px)`,
              }}
              animate={{
                y: [0, -8, 0],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 3 + delay,
                repeat: Infinity,
                delay,
                ease: "easeInOut",
              }}
            >
              <Icon className="h-5 w-5" />
            </motion.div>
          );
        })}
      </div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-3 text-center text-4xl font-bold tracking-tighter md:text-5xl"
      >
        How can I{" "}
        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
          help you
        </span>{" "}
        today?
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-10 max-w-md text-center text-muted-foreground"
      >
        Your premium AI assistant for coding, writing, analysis, and creative work.
      </motion.p>

      {/* Animated cards */}
      <div className="grid w-full max-w-2xl grid-cols-2 gap-3 md:grid-cols-4">
        {CARDS.map((card, i) => (
          <motion.button
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.08 }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => void createConversation()}
            className="group rounded-2xl glass p-4 text-left transition-shadow hover:shadow-lg hover:shadow-violet-500/10"
          >
            <card.icon className="mb-3 h-5 w-5 text-violet-400 transition-transform group-hover:scale-110" />
            <div className="font-medium">{card.title}</div>
            <div className="mt-1 text-xs text-muted-foreground">{card.desc}</div>
          </motion.button>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-8"
      >
        <Button variant="gradient" onClick={() => void createConversation()} className="ripple">
          <Sparkles className="h-4 w-4" />
          Start new conversation
        </Button>
      </motion.div>
    </div>
  );
}
