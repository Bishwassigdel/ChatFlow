"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  MessageSquarePlus,
  Pin,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, truncate } from "@/lib/utils";
import { useChatStore } from "@/store/chat-store";
import { useIsMobile } from "@/hooks/use-media-query";
import { ProfileMenu } from "@/components/features/profile-menu";

export function Sidebar() {
  const isMobile = useIsMobile();
  const collapsed = useChatStore((s) => s.sidebarCollapsed);
  const open = useChatStore((s) => s.sidebarOpen);
  const setCollapsed = useChatStore((s) => s.setSidebarCollapsed);
  const setOpen = useChatStore((s) => s.setSidebarOpen);
  const searchQuery = useChatStore((s) => s.searchQuery);
  const setSearchQuery = useChatStore((s) => s.setSearchQuery);
  const conversations = useChatStore((s) => s.conversations);
  const folders = useChatStore((s) => s.folders);
  const activeId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const pinConversation = useChatStore((s) => s.pinConversation);

  const filtered = conversations
    .filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const pinned = filtered.filter((c) => c.pinned);
  const unpinned = filtered.filter((c) => !c.pinned);

  const width = collapsed && !isMobile ? 72 : 320;

  return (
    <>
      <AnimatePresence>
        {isMobile && open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={cn(
          "glass-strong fixed z-50 flex h-full flex-col border-r border-white/10 md:relative",
          isMobile && !open && "-translate-x-full"
        )}
        animate={{ width }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        aria-label="Chat sidebar"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <AnimatePresence mode="wait">
            {!collapsed || isMobile ? (
              <motion.div
                key="logo-full"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3"
              >
                <motion.div
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/30"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                >
                  <Sparkles className="h-4 w-4 text-white" />
                </motion.div>
                <span className="text-lg font-semibold tracking-tight">ChatFlow</span>
              </motion.div>
            ) : (
              <motion.div
                key="logo-icon"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400"
              >
                <Sparkles className="h-4 w-4 text-white" />
              </motion.div>
            )}
          </AnimatePresence>

          {!isMobile && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          )}
        </div>

        {/* New chat */}
        <div className="p-3">
          <Button
            variant="gradient"
            className={cn("w-full ripple", collapsed && !isMobile && "px-0")}
            onClick={() => void createConversation()}
            aria-label="New conversation"
          >
            <MessageSquarePlus className="h-4 w-4" />
            {(!collapsed || isMobile) && "New chat"}
          </Button>
        </div>

        {/* Search */}
        {(!collapsed || isMobile) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="px-3 pb-3"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                aria-label="Search conversations"
              />
            </div>
          </motion.div>
        )}

        {/* Folders hint */}
        {(!collapsed || isMobile) && folders.length > 0 && (
          <div className="px-4 pb-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <FolderOpen className="h-3 w-3" />
              Folders
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {folders.map((f) => (
                <motion.span
                  key={f.id}
                  whileHover={{ scale: 1.05 }}
                  className="rounded-full px-2.5 py-1 text-xs font-medium"
                  style={{ backgroundColor: `${f.color}20`, color: f.color }}
                >
                  {f.name}
                </motion.span>
              ))}
            </div>
          </div>
        )}

        {/* Chat list */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-2 pb-2">
          {pinned.length > 0 && (
            <ChatSection
              title="Pinned"
              chats={pinned}
              activeId={activeId}
              collapsed={collapsed && !isMobile}
              onSelect={selectConversation}
              onDelete={deleteConversation}
              onPin={pinConversation}
            />
          )}
          <ChatSection
            title="Recent"
            chats={unpinned}
            activeId={activeId}
            collapsed={collapsed && !isMobile}
            onSelect={selectConversation}
            onDelete={deleteConversation}
            onPin={pinConversation}
          />
          {filtered.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No conversations yet
            </p>
          )}
        </div>

        {/* Profile */}
        <div className="border-t border-white/10 p-3">
          <ProfileMenu collapsed={collapsed && !isMobile} />
        </div>
      </motion.aside>
    </>
  );
}

function ChatSection({
  title,
  chats,
  activeId,
  collapsed,
  onSelect,
  onDelete,
  onPin,
}: {
  title: string;
  chats: { id: string; title: string; pinned: boolean; messages: { content: string }[] }[];
  activeId: string | null;
  collapsed: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
}) {
  if (chats.length === 0) return null;

  return (
    <div className="mb-3">
      {!collapsed && (
        <div className="px-3 py-2 text-xs uppercase tracking-widest text-muted-foreground">
          {title}
        </div>
      )}
      <AnimatePresence initial={false}>
        {chats.map((chat, i) => {
          const isActive = chat.id === activeId;
          const preview = chat.messages[chat.messages.length - 1]?.content;

          return (
            <motion.div
              key={chat.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.03 }}
            >
              <motion.div
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => onSelect(chat.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(chat.id);
                  }
                }}
                tabIndex={0}
                className={cn(
                  "group relative mb-1 flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-left transition-colors ripple",
                  isActive
                    ? "bg-white/10 shadow-inner ring-1 ring-violet-500/30"
                    : "hover:bg-white/5"
                )}
                whileHover={{ x: collapsed ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
                aria-current={isActive ? "true" : undefined}
                aria-label={`Open chat: ${chat.title}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-500/10 to-transparent"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}

                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xs font-semibold">
                  {chat.title.charAt(0).toUpperCase()}
                </div>

                {!collapsed && (
                  <div className="relative min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-medium">{chat.title}</span>
                      {chat.pinned && <Pin className="h-3 w-3 shrink-0 text-violet-400" />}
                    </div>
                    {preview && (
                      <p className="truncate text-xs text-muted-foreground">
                        {truncate(preview, 40)}
                      </p>
                    )}
                  </div>
                )}

                {!collapsed && (
                  <div className="relative flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPin(chat.id);
                      }}
                      className="rounded-lg p-1.5 hover:bg-white/10"
                      aria-label="Pin conversation"
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(chat.id);
                      }}
                      className="rounded-lg p-1.5 hover:bg-red-500/20 hover:text-red-400"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
