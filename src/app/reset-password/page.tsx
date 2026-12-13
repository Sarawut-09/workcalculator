import { Suspense } from "react";
import { getSupabaseEnvStatus } from "@/lib/supabase/config";
import { SetupBanner } from "@/components/SetupBanner";
import { ResetPasswordForm } from "./ResetPasswordForm";

function ResetPasswordFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3f7fc] p-6">
      <div className="w-full max-w-[440px] rounded-2xl border border-[#dde7f3] bg-white p-8 shadow-sm">
        <div className="h-6 w-44 animate-pulse rounded bg-[#dde7f3]/70" />
        <div className="mt-4 space-y-3">
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#f3f7fc]" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#f3f7fc]" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#dde7f3]/70" />
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  const envStatus = getSupabaseEnvStatus();

  if (!envStatus.isConfigured) {
    return <SetupBanner envStatus={envStatus} />;
  }

  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
