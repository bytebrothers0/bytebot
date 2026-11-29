import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Google } from "lucide-react";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const supabase = createClient();
  const searchParams = new URL(typeof window !== "undefined" ? window.location.href : "http://localhost").searchParams;
  const redirectTo = searchParams.get("redirectTo") || "/dashboard";

  async function signIn(formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert(error.message);
      return;
    }
    redirect(redirectTo);
  }

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback` },
    });
    if (error) alert(error.message);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center" />
            <span className="font-bold text-xl tracking-tight">ByteBot</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
          <p className="text-muted-foreground text-sm">Sign in to your ByteBot studio</p>
        </div>

        <form action={signIn} className="space-y-6" method="POST">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" name="email" placeholder="you@example.com" required className="w-full" leftIcon={<Mail className="w-4 h-4 text-muted-foreground" />} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" name="password" placeholder="••••••••" required className="w-full" leftIcon={<Lock className="w-4 h-4 text-muted-foreground" />} />
            </div>
          </div>
          <Button type="submit" className="w-full">Sign in</Button>
        </form>

        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-2 border border-input rounded-md px-4 py-2 text-sm font-medium text-foreground bg-background hover:bg-accent transition-colors"
        >
          <Google className="w-4 h-4" /> Continue with Google
        </button>

        <p className="text-sm text-center text-muted-foreground">
          Don&rsquo;t have an account?{" "}
          <Link href="/signup" className="font-medium text-primary hover:text-primary/90">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
