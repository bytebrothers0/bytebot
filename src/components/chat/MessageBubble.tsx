"use client";

import React from "react";
import { Bot, MessageCircle, Link, Copy, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  streaming?: boolean;
}

interface MessageBubbleProps {
  message: Message;
  accentColor: string;
  isLast?: boolean;
}

export function MessageBubble({ message, accentColor, isLast }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const bg = isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground";
  const align = isUser ? "ml-auto rounded-l-xl rounded-tr-xl" : "mr-auto rounded-r-xl rounded-tl-xl";
  const icon = isUser ? (
    <MessageCircle className="w-4 h-4" />
  ) : (
    <Bot className="w-4 h-4" />
  );

  return (
    <div className={cn("flex items-start gap-2 mb-3", isUser ? "flex-row-reverse" : "")}>
      {!isUser && icon}
      <div className={cn("px-4 py-2 rounded-xl text-sm leading-relaxed max-w-[80%]", bg, align)}>
        {message.content}
        {message.streaming && <span className="animate-pulse">…</span>}
      </div>
      {isUser && icon}
      {isLast && !isUser && message.sources && message.sources.length > 0 && (
        <div className="flex items-center gap-1 px-3 py-1 mt-1 rounded-lg bg-border text-xs text-muted-foreground">
          <Link className="w-3 h-3" />
          <span className="ml-0.5">Sources: {message.sources.join(", ")}</span>
        </div>
      )}
    </div>
  );
}

interface SkeletonMessageProps {}
export function SkeletonMessage() {
  return (
    <div className="flex items-start gap-2 mb-3">
      <Bot className="w-4 h-4 mt-1" />
      <div className="flex flex-col gap-2">
        <div className="h-3 w-3/4 rounded-md bg-muted" />
        <div className="h-3 w-1/2 rounded-md bg-muted" />
        <div className="h-3 w-3/4 rounded-md bg-muted" />
      </div>
    </div>
  );
}

interface CopyButtonProps {
  text: string;
}
export function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-md hover:bg-accent transition-colors"
      aria-label={copied ? "Copied!" : "Copy"}
    >
      {copied ? (
        <Check className="w-4 h-4 text-primary" />
      ) : (
        <Copy className="w-4 h-4 text-muted-foreground" />
      )}
    </button>
  );
}
