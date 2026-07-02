"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/store/chat-store";

const STEPS = [
  {
    title: "Welcome to ChatFlow",
    desc: "Your premium AI workspace with beautiful animations and powerful features.",
    icon: Sparkles,
  },
  {
    title: "Command Palette",
    desc: "Press ⌘K (or Ctrl+K) to search chats, run commands, and switch themes instantly.",
    icon: Sparkles,
  },
  {
    title: "Smart Conversations",
    desc: "Create chats, pin favorites, organize folders, and enjoy streaming AI responses.",
    icon: Sparkles,
  },
  {
    title: "You're all set!",
    desc: "Start a conversation and experience the future of AI chat.",
    icon: Sparkles,
  },
];

export function OnboardingTour() {
  const onboardingComplete = useChatStore((s) => s.onboardingComplete);
  const setOnboardingComplete = useChatStore((s) => s.setOnboardingComplete);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!onboardingComplete) {
      const timer = setTimeout(() => setVisible(true), 3500);
      return () => clearTimeout(timer);
    }
  }, [onboardingComplete]);

  const finish = () => {
    setVisible(false);
    setOnboardingComplete(true);
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      finish();
    }
  };

  const current = STEPS[step];

  return (
    <AnimatePresence>
      {visible && !onboardingComplete && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-8 left-1/2 z-[70] w-full max-w-md -translate-x-1/2 rounded-3xl glass-strong border border-white/10 p-6 shadow-2xl"
            role="dialog"
            aria-label="Onboarding tour"
          >
            <button
              onClick={finish}
              className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:bg-white/10 hover:text-foreground"
              aria-label="Skip tour"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400">
                <current.icon className="h-7 w-7 text-white" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">{current.title}</h3>
              <p className="mb-6 text-sm text-muted-foreground">{current.desc}</p>
            </motion.div>

            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === step ? "w-6 bg-violet-500" : "w-1.5 bg-white/20"
                    }`}
                  />
                ))}
              </div>
              <Button variant="gradient" onClick={next} className="ripple">
                {step < STEPS.length - 1 ? (
                  <>
                    Next <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  "Get started"
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
