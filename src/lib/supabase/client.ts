import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnvStatus } from "./config";

let browserClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
  if (browserClient) {
    return browserClient;
  }

  const { isConfigured, url, anonKey } = getSupabaseEnvStatus();

  if (!isConfigured) {
    throw new Error(
      "Supabase environment variables are not configured. Please check .env.local."
    );
  }

  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
