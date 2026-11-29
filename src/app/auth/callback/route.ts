import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function GET(req: Request) {
  const requestUrl = new URL(req.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    const supabase = createServerClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  redirect("/dashboard");
}
