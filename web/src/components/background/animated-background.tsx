"use client";

import { useEffect, useCallback, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export function AnimatedBackground() {
  const reducedMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 30 });

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (reducedMotion) return;
      const { innerWidth, innerHeight } = window;
      mouseX.set((e.clientX / innerWidth - 0.5) * 100);
      mouseY.set((e.clientY / innerHeight - 0.5) * 100);
    },
    [mouseX, mouseY, reducedMotion]
  );

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden noise" aria-hidden>
      {/* Base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-violet-950/40 via-background to-background" />

      {/* Aurora layers */}
      {!reducedMotion && (
        <>
          <motion.div
            className="absolute -top-1/2 -left-1/4 h-200 w-200 rounded-full bg-violet-600/20 blur-[120px]"
            animate={{
              x: [0, 100, 50, 0],
              y: [0, 50, 100, 0],
              scale: [1, 1.1, 0.95, 1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-1/4 -right-1/4 h-150 w-150 rounded-full bg-cyan-500/15 blur-[100px]"
            animate={{
              x: [0, -80, -40, 0],
              y: [0, -60, -30, 0],
              scale: [1, 0.9, 1.05, 1],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          />
          <motion.div
            className="absolute top-1/3 right-1/3 h-125 w-125 rounded-full bg-fuchsia-500/10 blur-[90px]"
            animate={{
              x: [0, 60, -30, 0],
              y: [0, -40, 60, 0],
            }}
            transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          />
        </>
      )}

      {/* Mouse-reactive glow */}
      {!reducedMotion && (
        <motion.div
          className="pointer-events-none absolute h-125 w-125 rounded-full bg-violet-500/10 blur-[80px]"
          style={{
            x: springX,
            y: springY,
            left: "50%",
            top: "50%",
            translateX: "-50%",
            translateY: "-50%",
          }}
        />
      )}

      {/* Mesh grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Light beams */}
      {!reducedMotion && (
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              "conic-gradient(from 180deg at 50% 50%, transparent 0deg, rgba(139,92,246,0.08) 60deg, transparent 120deg, rgba(6,182,212,0.06) 180deg, transparent 240deg)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Particles */}
      <ParticleField reduced={reducedMotion} />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background)/0.4)_100%)]" />
    </div>
  );
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: seededRandom(i * 5 + 1) * 100,
  y: seededRandom(i * 5 + 2) * 100,
  size: seededRandom(i * 5 + 3) * 3 + 1,
  duration: seededRandom(i * 5 + 4) * 20 + 15,
  delay: seededRandom(i * 5 + 5) * 5,
}));

function ParticleField({ reduced }: { reduced: boolean }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (reduced || !mounted) return null;

  return (
    <div className="absolute inset-0">
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/20"
          style={{
            left: `${p.x.toFixed(3)}%`,
            top: `${p.y.toFixed(3)}%`,
            width: `${p.size.toFixed(2)}px`,
            height: `${p.size.toFixed(2)}px`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
