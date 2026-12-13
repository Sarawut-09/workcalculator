import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnvStatus } from "@/lib/supabase/config";
import { SetupBanner } from "@/components/SetupBanner";
import { WorkDashboard } from "@/components/WorkDashboard";
import { BrandLogo } from "@/components/BrandLogo";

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
  const formatted = formatter.format(new Date());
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
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[#d8e4f2]/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo variant="light" size="sm" />
          <div className="h-11 w-28 animate-pulse rounded-2xl bg-[#f3f8fd]" />
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        <div className="h-20 animate-pulse rounded-3xl bg-white/80" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="col-span-2 h-32 animate-pulse rounded-3xl bg-[#0369a1]/20 sm:col-span-1" />
          <div className="h-32 animate-pulse rounded-3xl bg-white/80" />
          <div className="h-32 animate-pulse rounded-3xl bg-white/80" />
          <div className="col-span-2 h-24 animate-pulse rounded-3xl bg-white/80 sm:col-span-1 sm:h-32" />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="h-[500px] w-full animate-pulse rounded-3xl bg-white/80 lg:w-[380px] lg:shrink-0" />
          <div className="h-[500px] flex-1 animate-pulse rounded-3xl bg-white/80" />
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
