"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageBubble, SkeletonMessage } from "@/components/chat/MessageBubble";
import { cn } from "@/lib/utils";

export interface ChatConfig {
  name: string;
  welcomeMessage: string;
  primaryColor: string;
  theme: "light" | "dark";
  position: "bottom-right" | "bottom-left";
}

export interface ChatProps {
  config?: Partial<ChatConfig>;
  className?: string;
  // Returns the assistant response (+ optional sources). ChatInterface handles
  // inserting both the user and assistant messages and typing state.
  onMessage?: (message: string) => Promise<{ content: string; sources?: string[] }>;
  initialMessages?: Array<{ role: "user" | "assistant"; content: string }>;
}

export function ChatInterface({
  config = {},
  className,
  onMessage,
  initialMessages,
}: ChatProps) {
  const name = config.name ?? "ByteBot";
  const welcomeMessage = config.welcomeMessage ?? "Hi! I'm ByteBot. Ask me anything about this website!";
  const primaryColor = config.primaryColor ?? "#2563EB";
  const theme = config.theme ?? "light";
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string; sources?: string[]; streaming?: boolean }>
  >([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialMessages && messages.length === 0) {
      setMessages(initialMessages);
    } else if (messages.length === 0) {
      setMessages([
        { role: "assistant", content: welcomeMessage },
      ]);
    }
  }, [welcomeMessage, initialMessages, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    if (!value || isTyping) return;

    const userMsg = { role: "user" as const, content: value };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    if (onMessage) {
      try {
        const result = await onMessage(value);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: result.content,
            sources: result.sources,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, something went wrong. Please try again.",
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    } else {
      // Demo fallback: echo a helpful response
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Thanks for asking "${value}". This is the ByteBot demo. Connect an AI provider to enable real answers grounded in your website content.`,
            sources: [],
          },
        ]);
        setIsTyping(false);
      }, 1200);
    }
  };

  const accent = { backgroundColor: primaryColor };

  return (
    <div className={cn("relative w-full max-w-2xl", className)}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex flex-col h-[560px] w-full border border-border rounded-xl shadow-xl bg-card text-foreground"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 rounded-t-xl border-b border-border bg-secondary/50">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center" style={accent}>
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{name}</div>
                  <div className="text-xs text-muted-foreground">Online</div>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-8 w-8 p-0">
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <div className="flex flex-col gap-3">
                {messages.map((m, i) => (
                  <MessageBubble
                    key={i}
                    message={m}
                    accentColor={primaryColor}
                    isLast={i === messages.length - 1}
                  />
                ))}
                {isTyping && <SkeletonMessage />}
              </div>
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-3 border-t border-border bg-secondary/50 rounded-b-xl">
              <div className="flex items-end gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Ask ${name} anything…`}
                  disabled={isTyping}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={isTyping || !input.trim()}
                  variant="default"
                  className="h-9 w-9 p-0"
                  style={accent}
                >
                  <Send className="w-4 h-4 text-white" />
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
