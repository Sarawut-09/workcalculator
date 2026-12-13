import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnvStatus } from "./config";

export async function createClient() {
  const { isConfigured, url, anonKey } = getSupabaseEnvStatus();

  if (!isConfigured) {
    throw new Error(
      "Supabase environment variables are not configured. Please check .env.local."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot set cookies directly; session refresh
          // happens in middleware on subsequent requests.
        }
      },
    },
  });
}
