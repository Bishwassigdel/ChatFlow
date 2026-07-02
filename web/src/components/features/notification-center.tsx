"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, MessageSquare, Sparkles, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchNotifications, type Notification } from "@/lib/api/notifications";
import { formatRelativeTime } from "@/lib/utils";

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

const ICON_MAP: Record<string, typeof Sparkles> = {
  system: Sparkles,
  message: MessageSquare,
  feature: Bell,
  security: Shield,
};

export function NotificationCenter({ open, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetchNotifications()
      .then(({ notifications: items }) => setNotifications(items))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col glass-strong border-l border-white/10 shadow-2xl"
            role="dialog"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <h2 className="font-semibold">Notifications</h2>
              <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto p-3">
              {loading && (
                <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
              )}
              {!loading && notifications.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">No notifications</p>
              )}
              {notifications.map((n, i) => {
                const Icon = ICON_MAP[n.type] || Bell;
                return (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="mb-2 flex gap-3 rounded-2xl p-4 transition-colors hover:bg-white/5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20">
                      <Icon className="h-5 w-5 text-violet-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{n.title}</div>
                      <div className="text-xs text-muted-foreground">{n.body}</div>
                      <div className="mt-1 text-[10px] text-muted-foreground">
                        {formatRelativeTime(n.createdAt)}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
