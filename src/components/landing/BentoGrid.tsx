"use client";

import { Bot, Palette, Code2 } from "lucide-react";

const modes = [
  {
    title: "Live Sandbox",
    desc: "Chat with your trained bot inside the dashboard before you embed it.",
    icon: <Bot className="w-5 h-5" />,
  },
  {
    title: "Theme Customizer",
    desc: "Match colors, theme, and position to your brand. Changes preview live.",
    icon: <Palette className="w-5 h-5" />,
  },
  {
    title: "1-Line Embed",
    desc: "Copy one <script> tag and paste it on any external website.",
    icon: <Code2 className="w-5 h-5" />,
  },
];

export function BentoGrid() {
  return (
    <section className="px-6 pb-20 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Three studio modes
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything you need to go from URL to embedded bot.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {modes.map((mode) => (
            <div key={mode.title} className="rounded-2xl border border-border bg-card p-6 hover:shadow-xl transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                {mode.icon}
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{mode.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{mode.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
