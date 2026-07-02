"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUp,
  Mic,
  Paperclip,
  Sparkles,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useActiveConversation, useChatStore } from "@/store/chat-store";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

const SUGGESTIONS = [
  "Explain quantum computing simply",
  "Write a React hook for debouncing",
  "Design a landing page hero section",
  "Summarize this week's tech news",
];

const MAX_CHARS = 4000;

export function ChatInput() {
  const conversation = useActiveConversation();
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const createConversation = useChatStore((s) => s.createConversation);

  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [attachments, setAttachments] = useState<{ id: string; name: string; url: string }[]>([]);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  const handleSend = async () => {
    if (!value.trim() || isStreaming) return;

    setSending(true);
    const content = value;
    setValue("");
    setAttachments([]);

    if (!conversation?.id) {
      await createConversation();
    }

    await sendMessage(content);
    setSending(false);
    textareaRef.current?.focus();
  };

  useKeyboardShortcuts({
    "mod+enter": handleSend,
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      setAttachments((prev) => [
        ...prev,
        { id: `${Date.now()}-${file.name}`, name: file.name, url },
      ]);
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      setAttachments((prev) => [
        ...prev,
        { id: `${Date.now()}-${file.name}`, name: file.name, url },
      ]);
    });
  };

  return (
    <div className="relative z-20 border-t border-white/10 p-4 md:p-6">
      <div className="mx-auto max-w-3xl">
        {/* Suggestions when empty */}
        {(!conversation || conversation.messages.length === 0) && !value && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 flex flex-wrap gap-2"
          >
            {SUGGESTIONS.map((s, i) => (
              <motion.button
                key={s}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setValue(s)}
                className="rounded-2xl glass px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              >
                {s}
              </motion.button>
            ))}
          </motion.div>
        )}

        {/* Attachment previews */}
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-3 flex flex-wrap gap-2"
            >
              {attachments.map((a) => (
                <motion.div
                  key={a.id}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative flex items-center gap-2 rounded-xl glass px-3 py-2 text-sm"
                >
                  <ImageIcon className="h-4 w-4 text-violet-400" />
                  <span className="max-w-[120px] truncate">{a.name}</span>
                  <button
                    onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}
                    className="rounded-lg p-0.5 hover:bg-white/10"
                    aria-label={`Remove ${a.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input container */}
        <motion.div
          className={cn(
            "relative rounded-3xl glass transition-all duration-300",
            focused && "ring-2 ring-violet-500/40 shadow-lg shadow-violet-500/10"
          )}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          animate={focused ? { scale: 1.005 } : { scale: 1 }}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Message ChatFlow..."
            rows={1}
            maxLength={MAX_CHARS}
            disabled={isStreaming}
            className="w-full resize-none bg-transparent px-5 py-4 pr-36 text-[15px] leading-relaxed placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
            aria-label="Message input"
          />

          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <input
              ref={fileRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileSelect}
              aria-hidden
            />

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach file"
            >
              <Paperclip className="h-4 w-4" />
            </Button>

            <Button variant="ghost" size="icon-sm" aria-label="Voice input">
              <Mic className="h-4 w-4" />
            </Button>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="gradient"
                size="icon"
                onClick={handleSend}
                disabled={!value.trim() || isStreaming}
                className="ripple h-10 w-10 rounded-2xl"
                aria-label="Send message"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {sending ? (
                    <motion.span
                      key="sent"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                    >
                      <Sparkles className="h-4 w-4" />
                    </motion.span>
                  ) : (
                    <motion.span key="send" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <ArrowUp className="h-4 w-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="mt-2 flex items-center justify-between px-2 text-xs text-muted-foreground">
          <span>
            <kbd className="rounded bg-white/5 px-1.5 py-0.5 font-mono">⌘</kbd>
            {" + "}
            <kbd className="rounded bg-white/5 px-1.5 py-0.5 font-mono">Enter</kbd>
            {" to send"}
          </span>
          <span className={cn(value.length > MAX_CHARS * 0.9 && "text-amber-400")}>
            {value.length}/{MAX_CHARS}
          </span>
        </div>
      </div>
    </div>
  );
}
