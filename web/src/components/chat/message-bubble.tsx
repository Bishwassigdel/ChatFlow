"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import { Copy, Check, Pencil, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ChatMessage } from "@/types/chat";
import { cn, formatTime } from "@/lib/utils";
import { useChatStore } from "@/store/chat-store";
import { CodeBlock } from "@/components/chat/code-block";
import { MessageReactions } from "@/components/chat/message-reactions";
import { TypingCursor } from "@/components/chat/typing-indicator";

interface MessageBubbleProps {
  message: ChatMessage;
  index: number;
}

export function MessageBubble({ message, index }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const addReaction = useChatStore((s) => s.addReaction);
  const editMessage = useChatStore((s) => s.editMessage);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const copyContent = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const saveEdit = () => {
    editMessage(message.id, editContent);
    setEditing(false);
    toast.success("Message updated");
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{
        type: "spring",
        stiffness: 380,
        damping: 30,
        delay: index * 0.02,
      }}
      className={cn("group flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {/* Avatar */}
      {!isUser && (
        <motion.div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 ring-1 ring-white/10"
          whileHover={{ scale: 1.05 }}
        >
          <span className="text-sm">✨</span>
        </motion.div>
      )}

      <div className={cn("flex max-w-[75%] flex-col gap-1", isUser && "items-end")}>
        <motion.div
          className={cn(
            "gradient-border relative overflow-hidden rounded-3xl px-5 py-3.5 shadow-lg transition-shadow",
            isUser
              ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-violet-500/20"
              : "glass shadow-black/20",
            !isUser && "hover:shadow-violet-500/10 hover:-translate-y-0.5"
          )}
          whileHover={!isUser ? { y: -2 } : {}}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          {/* Highlight shimmer on hover */}
          {!isUser && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          )}

          {editing ? (
            <div className="space-y-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full resize-none rounded-xl bg-white/10 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                rows={3}
              />
              <div className="flex gap-2">
                <button onClick={saveEdit} className="text-xs text-violet-400 hover:underline">
                  Save
                </button>
                <button onClick={() => setEditing(false)} className="text-xs text-muted-foreground hover:underline">
                  Cancel
                </button>
              </div>
            </div>
          ) : isUser ? (
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{message.content}</p>
          ) : (
            <div className="prose-chat text-[15px]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const code = String(children).replace(/\n$/, "");
                    if (match) {
                      return <CodeBlock language={match[1]} code={code} />;
                    }
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
              {message.isStreaming && <TypingCursor />}
            </div>
          )}
        </motion.div>

        {/* Meta & actions */}
        <div className={cn("flex items-center gap-2 px-1", isUser && "flex-row-reverse")}>
          <span className="text-[10px] text-muted-foreground">
            {formatTime(new Date(message.createdAt))}
            {message.edited && " · edited"}
          </span>

          <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <ActionButton onClick={copyContent} label="Copy">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </ActionButton>
            {isUser && (
              <ActionButton onClick={() => setEditing(true)} label="Edit">
                <Pencil className="h-3.5 w-3.5" />
              </ActionButton>
            )}
            {!isUser && (
              <ActionButton onClick={() => {}} label="More">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </ActionButton>
            )}
          </div>
        </div>

        {/* Reactions */}
        <MessageReactions
          reactions={message.reactions}
          onReact={(emoji) => addReaction(message.id, emoji)}
        />
      </div>
    </motion.div>
  );
}

function ActionButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
      aria-label={label}
    >
      {children}
    </motion.button>
  );
}
