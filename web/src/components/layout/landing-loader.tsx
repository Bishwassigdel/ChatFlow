"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface LandingLoaderProps {
  onComplete: () => void;
}

export function LandingLoader({ onComplete }: LandingLoaderProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2200),
      setTimeout(() => onComplete(), 3200),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {phase < 4 && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(20px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Logo reveal */}
          <motion.div
            className="relative mb-8"
            initial={{ scale: 0, opacity: 0, filter: "blur(20px)" }}
            animate={
              phase >= 1
                ? { scale: 1, opacity: 1, filter: "blur(0px)" }
                : {}
            }
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <motion.div
              className="absolute inset-0 rounded-3xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 blur-2xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-2xl shadow-violet-500/40">
              <Sparkles className="h-12 w-12 text-white" />
            </div>
          </motion.div>

          {/* Text reveal */}
          <motion.div
            className="overflow-hidden text-center"
            initial={{ opacity: 0 }}
            animate={phase >= 2 ? { opacity: 1 } : {}}
          >
            <motion.h1
              className="text-5xl font-bold tracking-tighter"
              initial={{ y: 60, filter: "blur(10px)" }}
              animate={phase >= 2 ? { y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                ChatFlow
              </span>
            </motion.h1>
            <motion.p
              className="mt-3 text-muted-foreground"
              initial={{ y: 30, opacity: 0 }}
              animate={phase >= 2 ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              AI conversations, reimagined
            </motion.p>
          </motion.div>

          {/* Loading bar */}
          <motion.div
            className="mt-12 h-1 w-48 overflow-hidden rounded-full bg-white/10"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={phase >= 3 ? { opacity: 1, scaleX: 1 } : {}}
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
              initial={{ width: "0%" }}
              animate={phase >= 3 ? { width: "100%" } : {}}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
