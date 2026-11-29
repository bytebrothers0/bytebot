import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock } from "lucide-react";
import { redirect } from "next/navigation";

export default async function SignupPage() {
  const supabase = createClient();

  async function signUp(formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      alert(error.message);
      return;
    }
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center" />
            <span className="font-bold text-xl tracking-tight">ByteBot</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground">Create your account</h2>
          <p className="text-muted-foreground text-sm">Start building your website chatbot</p>
        </div>

        <form action={signUp} className="space-y-6" method="POST">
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
          <Button type="submit" className="w-full">Create account</Button>
        </form>

        <p className="text-sm text-center text-muted-foreground">
          Already have an account?{" "}
          <a href="/login" className="font-medium text-primary hover:text-primary/90">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
