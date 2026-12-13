import { Suspense } from "react";
import { getSupabaseEnvStatus } from "@/lib/supabase/config";
import { SetupBanner } from "@/components/SetupBanner";
import { LoginForm } from "./LoginForm";

function LoginFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3f7fc] p-6">
      <div className="w-full max-w-[440px] rounded-2xl border border-[#dde7f3] bg-white p-8 shadow-sm">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-[#dde7f3]/70" />
        <div className="mt-3 h-4 w-64 animate-pulse rounded bg-[#dde7f3]/50" />
        <div className="mt-6 space-y-4">
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#f3f7fc]" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#f3f7fc]" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#dde7f3]/70" />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const envStatus = getSupabaseEnvStatus();

  if (!envStatus.isConfigured) {
    return <SetupBanner envStatus={envStatus} />;
  }

  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
