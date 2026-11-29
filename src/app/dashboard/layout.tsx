import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bot, List, Palette, Code2, Settings, LogOut } from "lucide-react";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 border-r border-border bg-card flex-col fixed inset-y-0 left-0 z-20">
        <div className="flex items-center gap-2 px-6 py-4">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center" />
          <span className="font-bold text-lg tracking-tight">ByteBot</span>
          <span className="text-[10px] font-mono text-muted-foreground tracking-tighter opacity-60 ml-1">
            by ByteBrothers
          </span>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary text-primary-foreground"
          >
            <List className="w-4 h-4" /> My Chatbots
          </Link>
        </nav>
        <div className="mt-auto p-4 border-t border-border/50">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign out
          </Link>
        </div>
      </aside>

      <div className="flex-1 pl-64 p-8 md:p-12">
        {children}
      </div>
    </div>
  );
}