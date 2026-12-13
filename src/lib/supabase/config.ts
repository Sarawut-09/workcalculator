export interface SupabaseEnvStatus {
  isConfigured: boolean;
  hasUrl: boolean;
  hasAnonKey: boolean;
  url: string;
  anonKey: string;
}

function isPlaceholder(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return true;
  return (
    normalized.includes("your-project") ||
    normalized.includes("your_supabase") ||
    normalized.includes("your-supabase") ||
    normalized.includes("your-anon-key") ||
    normalized.includes("replace-with") ||
    normalized === "placeholder"
  );
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSupabaseEnvStatus(): SupabaseEnvStatus {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

  const hasUrl = !isPlaceholder(url) && isValidHttpUrl(url);
  const hasAnonKey = !isPlaceholder(anonKey) && anonKey.length >= 20;

  return {
    isConfigured: hasUrl && hasAnonKey,
    hasUrl,
    hasAnonKey,
    url,
    anonKey,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnvStatus().isConfigured;
}
