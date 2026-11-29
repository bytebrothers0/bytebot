"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Bot, Palette, Code2, Copy, Link, ArrowRight, Trash2 } from "lucide-react";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { createServerClient } from "@/lib/supabase/server";

type Chatbot = {
  id: string;
  user_id: string;
  name: string;
  source_url: string | null;
  welcome_message: string;
  primary_color: string;
  theme: "light" | "dark";
  position: "bottom-right" | "bottom-left";
  created_at: string;
};

export default function StudioPage() {
  const params = useParams();
  const chatbotId = String(params.chatbotId);
  const router = useRouter();
  const supabase = createServerClient();

  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [mode, setMode] = useState<"preview" | "customize" | "embed">("preview");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");

  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string; sources?: string[] }>>([
    { role: "assistant", content: "Hi! I'm ByteBot. Ask me anything about this website!" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    loadChatbot();
  }, [chatbotId]);

  async function loadChatbot() {
    setStatus(true);
    const { data, error } = await supabase
      .from("chatbots")
      .select("*")
      .eq("id", chatbotId)
      .single();
    if (error || !data) {
      alert("Chatbot not found.");
      router.push("/dashboard");
      return;
    }
    setChatbot(data);
    setMessages([
      { role: "assistant", content: data.welcome_message },
    ]);
    setStatus("idle");
  }

  async function updateChatbot(updates: Partial<Chatbot>) {
    if (!chatbot) return;
    setSaving(true);
    const { error } = await supabase
      .from("chatbots")
      .update(updates)
      .eq("id", chatbot.id);
    setSaving(false);
    if (error) {
      setStatus("error");
      setStatusMsg(error.message);
      return;
    }
    setChatbot((prev) => (prev ? { ...prev, ...updates } : null));
    setStatus("success");
    setStatusMsg("Saved.");
    setTimeout(() => setStatus("idle"), 1500);
  }

  const handleSend = async (value: string) => {
    const userMsg = { role: "user" as const, content: value };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbotId, message: value, history: messages }),
      });
      if (!res.ok) throw new Error("Failed to get response");

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response ?? "I'm sorry, I couldn't generate a response.",
          sources: data.sources,
        },
      ]);
    } catch (err) {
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
  };

  if (!chatbot) return null;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground mb-1">
            {chatbot.id.slice(0, 8)}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {chatbot.name}
          </h1>
          <p className="text-muted-foreground text-sm">{chatbot.source_url ?? "No source URL"}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowRight className="w-3 h-3 mr-1" /> Back to dashboard
          </Button>
          <Button variant="destructive" size="sm" onClick={() => {
            if (confirm("Delete this chatbot?")) {
              supabase.from("chatbots").delete().eq("id", chatbotId).then(() => router.push("/dashboard"));
            }
          }}>
            <Trash2 className="w-3 h-3 mr-1" /> Delete
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="w-full">
        <TabsList>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <Bot className="w-4 h-4" /> Preview / Test
          </TabsTrigger>
          <TabsTrigger value="customize" className="flex items-center gap-2">
            <Palette className="w-4 h-4" /> Customize
          </TabsTrigger>
          <TabsTrigger value="embed" className="flex items-center gap-2">
            <Code2 className="w-4 h-4" /> Embed
          </TabsTrigger>
        </TabsList>

        {/* Mode 1: Preview / Test */}
        <TabsContent value="preview" className="mt-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-bold mb-4">Test your bot</h2>
            <p className="text-muted-foreground text-sm mb-4">
              Chat with your trained ByteBot. Answers are grounded strictly in
              your scraped website content.
            </p>
            <ChatInterface
              config={{
                name: chatbot.name,
                welcomeMessage: chatbot.welcome_message,
                primaryColor: chatbot.primary_color,
                theme: chatbot.theme,
                position: chatbot.position,
              }}
              onMessage={handleSend}
            />
          </div>
        </TabsContent>

        {/* Mode 2: Customize */}
        <TabsContent value="customize" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form className="space-y-6" onSubmit={(e) => {
              e.preventDefault();
              updateChatbot({
                name: (e.target as any).elements.namedItem("name").value,
                welcome_message: (e.target as any).elements.namedItem("welcome_message").value,
                primary_color: (e.target as any).elements.namedItem("primary_color").value,
                theme: (e.target as any).elements.namedItem("theme").value,
                position: (e.target as any).elements.namedItem("position").value,
              });
            }}>
              <div className="space-y-4">
                <div>
                  <Label>Bot name</Label>
                  <Input name="name" defaultValue={chatbot.name} className="w-full" />
                </div>
                <div>
                  <Label>Welcome message</Label>
                  <Input name="welcome_message" defaultValue={chatbot.welcome_message} className="w-full" />
                </div>
                <div>
                  <Label>Primary brand color</Label>
                  <Input name="primary_color" type="color" defaultValue={chatbot.primary_color} className="w-full h-10 p-0" />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center justify-between">
                    <span>Theme</span>
                    <span className="text-xs text-muted-foreground">{chatbot.theme}</span>
                  </Label>
                  <Switch checked={chatbot.theme === "dark"} onCheckedChange={(v) => {
                    updateChatbot({ theme: v ? "dark" : "light" });
                  }} />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center justify-between">
                    <span>Position</span>
                    <span className="text-xs text-muted-foreground">{chatbot.position}</span>
                  </Label>
                  <Switch checked={chatbot.position === "bottom-left"} onCheckedChange={(v) => {
                    updateChatbot({ position: v ? "bottom-left" : "bottom-right" });
                  }} />
                </div>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </form>

            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4">Live preview</h3>
              <ChatInterface
                config={{
                  name: chatbot.name,
                  welcomeMessage: chatbot.welcome_message,
                  primaryColor: chatbot.primary_color,
                  theme: chatbot.theme,
                  position: chatbot.position,
                }}
              />
            </div>
          </div>
          {status === "success" && (
            <div className="mt-3 rounded-md bg-green-500/10 text-green-600 text-sm font-medium p-2">{statusMsg}</div>
          )}
          {status === "error" && (
            <div className="mt-3 rounded-md bg-red-500/10 text-red-600 text-sm font-medium p-2">{statusMsg}</div>
          )}
        </TabsContent>

        {/* Mode 3: Embed */}
        <TabsContent value="embed" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-lg font-bold mb-4">Embed on your site</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Paste this <code className="font-mono text-xs bg-secondary px-1.5 rounded">&lt;script&gt;</code>
                tag anywhere on your external website.
              </p>
              <div className="relative mb-4">
                <textarea
                  readOnly
                  className="w-full h-24 p-3 font-mono text-xs bg-secondary border-0 rounded-lg focus:ring-0"
                  value={`<script src="https://YOUR_DOMAIN/widget.js" data-chatbot-id="${chatbot.id}" async></script>`}
                />
                <Button size="sm" className="absolute right-2 top-2" onClick={() => {
                  navigator.clipboard.writeText(
                    `<script src="https://YOUR_DOMAIN/widget.js" data-chatbot-id="${chatbot.id}" async></script>`
                  );
                }}>
                  <Copy className="w-3 h-3 mr-1" /> Copy
                </Button>
              </div>
              <div className="space-y-3 text-sm text-muted-foreground">
                <p><strong>Plain HTML:</strong> Paste before closing <code className="font-mono">&lt;/body&gt;</code>.</p>
                <p><strong>React / Next.js:</strong> Add to <code className="font-mono">layout.tsx</code> or page <code className="font-mono">useEffect</code>.</p>
                <p><strong>WordPress:</strong> Insert via a "Custom HTML" block or theme footer.</p>
              </div>
            </div>

            <div className="bg-secondary/30 rounded-xl p-4">
              <h3 className="text-sm font-semibold mb-3">Installation guide</h3>
              <div className="space-y-4 text-xs text-muted-foreground">
                <div>
                  <div className="font-medium mb-1">1. Copy the snippet above</div>
                  <div>Paste it into your site's HTML.</div>
                </div>
                <div>
                  <div className="font-medium mb-1">2. The widget loads asynchronously</div>
                  <div>It won't block your page render.</div>
                </div>
                <div>
                  <div className="font-medium mb-1">3. Styles are isolated</div>
                  <div>Shadow DOM prevents CSS conflicts.</div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
