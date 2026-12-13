import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnvStatus } from "@/lib/supabase/config";
import { SetupBanner } from "@/components/SetupBanner";
import { WorkDashboard } from "@/components/WorkDashboard";

function getBangkokTodayParts(): {
  todayIso: string;
  year: number;
  month: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const formatted = formatter.format(new Date()); // YYYY-MM-DD
  const [yStr, mStr] = formatted.split("-");
  const year = Number.parseInt(yStr, 10);
  const month = Number.parseInt(mStr, 10);
  return {
    todayIso: formatted,
    year: Number.isNaN(year) ? 2026 : year,
    month: Number.isNaN(month) ? 1 : month,
  };
}

function DashboardLoadingShell() {
  return (
    <div className="min-h-screen bg-[#f3f7fc]">
      <header className="sticky top-0 z-30 border-b border-[#dde7f3] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-20 overflow-hidden rounded-xl border border-[#dde7f3] bg-[#f7fafd] shadow-xs">
              <img
                src="/logo.jpg"
                alt="work calculator logo"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-[#0f1f38] sm:text-lg">
                work calculator
              </div>
              <div className="text-xs text-[#627894]">
                ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ
              </div>
            </div>
          </div>
          <div className="h-11 w-32 animate-pulse rounded-xl bg-[#f3f7fc]" />
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="h-20 animate-pulse rounded-2xl border border-[#dde7f3] bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-[#dde7f3] bg-white"
            />
          ))}
        </div>
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="h-[520px] w-full animate-pulse rounded-2xl border border-[#dde7f3] bg-white lg:w-[380px] lg:shrink-0" />
          <div className="h-[520px] flex-1 animate-pulse rounded-2xl border border-[#dde7f3] bg-white" />
        </div>
      </main>
    </div>
  );
}

async function AuthenticatedDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { todayIso, year, month } = getBangkokTodayParts();

  return (
    <WorkDashboard
      userId={user.id}
      userEmail={user.email ?? ""}
      todayIso={todayIso}
      initialYear={year}
      initialMonth={month}
    />
  );
}

export default function HomePage() {
  const envStatus = getSupabaseEnvStatus();

  if (!envStatus.isConfigured) {
    return <SetupBanner envStatus={envStatus} />;
  }

  return (
    <Suspense fallback={<DashboardLoadingShell />}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}
