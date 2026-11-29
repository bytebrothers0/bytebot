import React from "react";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Plus, Bot, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default async function DashboardPage() {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: chatbots } = await supabase
    .from("chatbots")
    .select("*")
    .order("created_at", { ascending: false });

  const [creating, setCreating] = React.useState(false);
  const [name, setName] = React.useState("");
  const [sourceUrl, setSourceUrl] = React.useState("");

  async function createChatbot() {
    if (!name.trim() || !sourceUrl.trim()) return;
    setCreating(true);
    const { error } = await supabase.from("chatbots").insert({
      user_id: user.id,
      name: name.trim(),
      source_url: sourceUrl.trim(),
    });
    setCreating(false);
    if (error) {
      alert(error.message);
      return;
    }
    setName("");
    setSourceUrl("");
    // Refresh
    window.location.reload();
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 border-r border-border bg-card flex-col fixed inset-y-0 left-0 z-20">
        <div className="flex items-center gap-2 px-6 py-4">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center" />
          <span className="font-bold text-lg tracking-tight">ByteBot</span>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <a
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary text-primary-foreground"
          >
            <List className="w-4 h-4" /> My Chatbots
          </a>
        </nav>
        <div className="p-4 text-[10px] font-mono text-muted-foreground text-center">
          Powered by ByteBot • ByteBrothers
        </div>
      </aside>

      <div className="flex-1 p-8 md:p-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">My Chatbots</h1>
            <p className="text-muted-foreground">Create, train, and manage your website bots.</p>
          </div>
          <Button
            onClick={() => (creating ? null : setCreating(true))}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Chatbot
          </Button>
        </div>

        {creating ? (
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <form onSubmit={(e) => { e.preventDefault(); createChatbot(); }} className="space-y-4">
              <div className="space-y-2">
                <Label>Chatbot name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Support Bot" required />
              </div>
              <div className="space-y-2">
                <Label>Website URL to train on</Label>
                <Input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://example.com" required />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit">Create &amp; Train</Button>
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {chatbots && chatbots.length > 0 ? (
              chatbots.map((cb) => (
                <a
                  key={cb.id}
                  href={`/dashboard/${cb.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 hover:bg-secondary/50 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground group-hover:text-primary">{cb.name}</h3>
                    <span className="text-xs font-mono text-muted-foreground">{cb.id.slice(0, 8)}…</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{cb.source_url}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <span className="text-xs font-mono text-muted-foreground">{cb.theme}</span>
                    <Bot className="w-4 h-4 text-muted-foreground" />
                  </div>
                </a>
              ))
            ) : (
              <div className="col-span-3 rounded-xl border border-dashed border-border bg-secondary/30 p-12 text-center">
                <Bot className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="font-semibold text-foreground">No chatbots yet</h3>
                <p className="text-muted-foreground text-sm">Create your first chatbot to get started.</p>
                <Button onClick={() => setCreating(true)} className="mt-4">Create Chatbot</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
