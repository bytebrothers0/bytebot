"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Menu, X, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="flex items-center justify-between px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 rounded-md flex items-center justify-center bg-primary">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">ByteBot</span>
          </div>
          <span className="text-xs font-mono text-muted-foreground tracking-tighter opacity-60">
            by ByteBrothers
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-foreground">
          <Link href="/" className="hover:text-primary transition-colors">Product</Link>
          <Link href="/dashboard" className="hover:text-primary transition-colors">Studio</Link>
          <a href="/" className="text-primary hover:text-primary/90 transition-colors">
            Get Started
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="hidden md:block">
            Sign in
          </Button>
          <Button size="sm">Get started</Button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            aria-label="Open menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </nav>
  );
}
