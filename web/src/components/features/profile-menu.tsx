"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import {
  Bell,
  ChevronUp,
  LogOut,
  Moon,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

interface ProfileMenuProps {
  collapsed?: boolean;
}

export function ProfileMenu({ collapsed }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "CF";

  const handleLogout = async () => {
    await logout();
    setOpen(false);
  };

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-white/5",
          collapsed && "justify-center"
        )}
        aria-expanded={open}
        aria-label="Profile menu"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-fuchsia-500 text-sm font-bold text-white shadow-lg">
          {initials}
        </div>
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1 text-left">
              <div className="truncate text-sm font-medium">{user?.name || "ChatFlow User"}</div>
              <div className="truncate text-xs text-muted-foreground capitalize">
                {user?.role || "user"} plan
              </div>
            </div>
            <ChevronUp
              className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
            />
          </>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={cn(
                "absolute bottom-full z-50 mb-2 overflow-hidden rounded-2xl glass-strong border border-white/10 shadow-2xl",
                collapsed ? "left-0 w-56" : "left-0 right-0"
              )}
            >
              <MenuItem icon={<User className="h-4 w-4" />} label="Profile" />
              <MenuItem icon={<Settings className="h-4 w-4" />} label="Settings" />
              <MenuItem icon={<Bell className="h-4 w-4" />} label="Notifications" />
              <div className="border-t border-white/10 p-2">
                <div className="px-3 py-1.5 text-xs text-muted-foreground">Theme</div>
                <div className="flex gap-1 p-1">
                  {[
                    { id: "light", icon: Sun },
                    { id: "dark", icon: Moon },
                    { id: "system", icon: Settings },
                  ].map(({ id, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setTheme(id)}
                      className={cn(
                        "flex flex-1 items-center justify-center rounded-xl py-2 transition-colors hover:bg-white/10",
                        theme === id && "bg-violet-500/20 text-violet-400"
                      )}
                      aria-label={`${id} theme`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
              <MenuItem
                icon={<LogOut className="h-4 w-4" />}
                label="Sign out"
                destructive
                onClick={handleLogout}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  destructive,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  destructive?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-white/10",
        destructive && "text-red-400 hover:bg-red-500/10"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
