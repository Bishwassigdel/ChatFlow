"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { MessageBubble } from "@/components/chat/message-bubble";
import { ThinkingIndicator } from "@/components/chat/typing-indicator";
import { EmptyState } from "@/components/chat/empty-state";
import { ChatHeader } from "@/components/chat/chat-header";
import { useActiveConversation, useChatStore } from "@/store/chat-store";
import { formatDateLabel } from "@/lib/utils";

export function ChatArea() {
  const conversation = useActiveConversation();
  const isStreaming = useChatStore((s) => s.isStreaming);
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const groupedMessages = useMemo(() => {
    if (!conversation) return [];
    const groups: { date: string; messages: typeof conversation.messages }[] = [];
    let currentDate = "";

    for (const msg of conversation.messages) {
      const date = formatDateLabel(new Date(msg.createdAt));
      if (date !== currentDate) {
        currentDate = date;
        groups.push({ date, messages: [msg] });
      } else {
        groups[groups.length - 1].messages.push(msg);
      }
    }
    return groups;
  }, [conversation]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
    if (isNearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversation?.messages]);

  const onScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setScrollProgress(scrollTop / (scrollHeight - clientHeight));
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollBtn(false);
  };

  if (!conversation) {
    return <EmptyState />;
  }

  return (
    <div className="relative flex h-full flex-1 flex-col overflow-hidden">
      <ChatHeader conversation={conversation} />

      {/* Scroll progress */}
      <div className="relative h-0.5 w-full bg-white/5">
        <motion.div
          className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Messages */}
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="custom-scrollbar relative flex-1 overflow-y-auto px-4 py-6 md:px-8"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {conversation.messages.length === 0 ? (
          <EmptyState compact />
        ) : (
          <div className="mx-auto max-w-3xl space-y-8">
            {groupedMessages.map((group) => (
              <div key={group.date}>
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="sticky top-0 z-10 mx-auto mb-6 w-fit rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-muted-foreground"
                >
                  {group.date}
                </motion.div>

                <div className="space-y-6">
                  {group.messages.map((msg, i) => (
                    <MessageBubble key={msg.id} message={msg} index={i} />
                  ))}
                </div>
              </div>
            ))}

            <AnimatePresence>
              {isStreaming && conversation.messages.length > 0 && (
                <ThinkingIndicator />
              )}
            </AnimatePresence>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Scroll to bottom */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            onClick={scrollToBottom}
            className="absolute bottom-32 right-8 z-20 flex h-10 w-10 items-center justify-center rounded-2xl glass shadow-xl hover:bg-white/10"
            aria-label="Scroll to bottom"
          >
            <ChevronDown className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
