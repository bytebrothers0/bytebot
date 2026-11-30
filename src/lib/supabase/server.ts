import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest } from "next/server";

export function createServerClient(request: NextRequest) {
  const cookieStore = {
    get(name: string) {
      return request.cookies.get(name)?.value;
    },
    set(name: string, value: string, options: CookieOptions) {
      try {
        // @ts-expect-error
        request.cookies.set({ name, value, ...options });
      } catch {
        // The `set` method was called from a Server Component.
      }
    },
    remove(name: string, options: CookieOptions) {
      try {
        // @ts-expect-error
        request.cookies.set({ name, value: "", ...options });
      } catch {
        // The `remove` method was called from a Server Component.
      }
    },
  };

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: cookieStore,
    }
  );
}

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}