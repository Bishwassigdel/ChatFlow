"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import {
  MessageSquarePlus,
  Moon,
  Search,
  Settings,
  Sun,
  Trash2,
  Pin,
  Sparkles,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useChatStore } from "@/store/chat-store";
import { toast } from "sonner";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const { theme, setTheme } = useTheme();
  const conversations = useChatStore((s) => s.conversations);
  const createConversation = useChatStore((s) => s.createConversation);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const pinConversation = useChatStore((s) => s.pinConversation);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  const run = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 max-w-xl">
        <Command className="glass-strong" loop>
          <div className="flex items-center border-b border-white/10 px-4">
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder="Search commands, chats..."
              className="flex h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="hidden rounded bg-white/5 px-2 py-0.5 font-mono text-xs sm:inline">
              ESC
            </kbd>
          </div>

          <Command.List className="custom-scrollbar max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
              No results found.
            </Command.Empty>

            <Command.Group heading="Actions" className="px-2 py-1.5 text-xs text-muted-foreground">
              <CommandItem
                icon={<MessageSquarePlus className="h-4 w-4" />}
                onSelect={() => run(() => void createConversation())}
              >
                New conversation
              </CommandItem>
              <CommandItem
                icon={<Sparkles className="h-4 w-4" />}
                onSelect={() => run(() => toast.info("Onboarding tour coming soon"))}
              >
                Start onboarding tour
              </CommandItem>
              <CommandItem
                icon={<Settings className="h-4 w-4" />}
                onSelect={() => run(() => toast.info("Open settings panel"))}
              >
                Open settings
              </CommandItem>
            </Command.Group>

            <Command.Group heading="Theme" className="px-2 py-1.5 text-xs text-muted-foreground">
              <CommandItem
                icon={<Sun className="h-4 w-4" />}
                onSelect={() => run(() => setTheme("light"))}
              >
                Light mode {theme === "light" && "✓"}
              </CommandItem>
              <CommandItem
                icon={<Moon className="h-4 w-4" />}
                onSelect={() => run(() => setTheme("dark"))}
              >
                Dark mode {theme === "dark" && "✓"}
              </CommandItem>
              <CommandItem
                icon={<Settings className="h-4 w-4" />}
                onSelect={() => run(() => setTheme("system"))}
              >
                System theme {theme === "system" && "✓"}
              </CommandItem>
            </Command.Group>

            {conversations.length > 0 && (
              <Command.Group heading="Chats" className="px-2 py-1.5 text-xs text-muted-foreground">
                {conversations.map((c) => (
                  <Command.Item
                    key={c.id}
                    value={c.title}
                    onSelect={() => run(() => selectConversation(c.id))}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm aria-selected:bg-white/10"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-xs font-semibold">
                      {c.title.charAt(0)}
                    </span>
                    <span className="flex-1 truncate">{c.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        pinConversation(c.id);
                      }}
                      className="rounded p-1 hover:bg-white/10"
                      aria-label="Pin"
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(c.id);
                        toast.success("Conversation deleted");
                      }}
                      className="rounded p-1 hover:bg-red-500/20 hover:text-red-400"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function CommandItem({
  children,
  icon,
  onSelect,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm aria-selected:bg-white/10"
    >
      <span className="text-muted-foreground">{icon}</span>
      {children}
    </Command.Item>
  );
}
