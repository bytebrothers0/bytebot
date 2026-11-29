export function Footer() {
  return (
    <footer className="border-t border-border bg-background px-6 py-12">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center" />
          <span className="font-bold text-xl tracking-tight">ByteBot</span>
          <span className="text-xs font-mono text-muted-foreground tracking-tighter opacity-60 ml-1">
            by ByteBrothers
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Build, train, and embed AI website support chatbots.
        </p>
        <div className="text-xs font-mono text-muted-foreground">
          &copy; {new Date().getFullYear()} ByteBrothers. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
