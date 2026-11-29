"use client";

import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { Button } from "@/components/ui/button";

export function Hero() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative px-6 pt-32 pb-20 md:pt-40 md:pb-32 lg:pt-48 lg:pb-40 overflow-hidden">
      <div className="mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-mono text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Shadow DOM • Zero conflicts
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-balance text-foreground">
              Train a chatbot on your <br />
              website in minutes.
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Point ByteBot at your site URL, we crawl and index your pages, then
              you embed a single <code className="font-mono text-xs bg-secondary px-1.5 py-0.5 rounded">&lt;script&gt;</code>
              tag. No builders. No bloat.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="w-full sm:w-auto" onClick={() => setDemoOpen(true)}>
                Try the live demo <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
                <a href="/dashboard">Sign in to Studio</a>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="bg-card border border-border rounded-2xl shadow-xl p-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-primary/5 opacity-50 pointer-events-none" />
              <div className="flex items-center justify-between px-4 py-3 rounded-t-xl border-b border-border bg-secondary/50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-[10px] text-white font-bold">B</span>
                  </div>
                  <div>
                    <div className="text-xs font-semibold">ByteBot</div>
                    <div className="text-[10px] text-muted-foreground">demo widget</div>
                  </div>
                </div>
                <button
                  onClick={() => setDemoOpen(true)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Open preview
                </button>
              </div>
              <div className="h-48 bg-muted/60 rounded-xl flex items-center justify-center mb-4">
                <span className="text-xs text-muted-foreground">Live chat preview</span>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] text-white font-bold">B</span>
                  </div>
                  <div className="bg-muted px-3 py-2 rounded-xl text-sm max-w-[80%]">
                    Hi! I'm ByteBot. Ask me anything about this website!
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <div className="bg-primary px-3 py-2 rounded-xl text-sm text-white max-w-[80%]">
                    How do I reset my password?
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] text-white font-bold">B</span>
                  </div>
                  <div className="bg-muted px-3 py-2 rounded-xl text-sm max-w-[80%]">
                    Check the account settings page, or email support.
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 px-4 py-3 border-t border-border bg-secondary/50 text-[10px] font-mono text-muted-foreground text-center">
                Powered by ByteBot • ByteBrothers
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
