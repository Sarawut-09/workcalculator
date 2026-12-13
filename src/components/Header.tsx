"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, User } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

interface HeaderProps {
  userEmail: string;
}

export function Header({ userEmail }: HeaderProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error("ไม่สามารถออกจากระบบได้ กรุณาลองใหม่อีกครั้ง");
        setIsSigningOut(false);
        return;
      }
      toast.success("ออกจากระบบเรียบร้อยแล้ว");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการออกจากระบบ");
      setIsSigningOut(false);
    }
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#dde7f3]/90 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-10 w-18 shrink-0 overflow-hidden rounded-xl border border-[#dde7f3] bg-[#f7fafd] shadow-xs sm:h-10 sm:w-20">
            <img
              src="/logo.jpg"
              alt="work calculator logo"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-[#0f1f38] sm:text-lg">
              work calculator
            </h1>
            <p className="truncate text-xs text-[#627894]">
              ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-xl border border-[#dde7f3] bg-[#f7fafd] px-3 py-2 sm:flex">
            <User className="h-4 w-4 shrink-0 text-[#0369a1]" />
            <span
              className="max-w-[200px] truncate text-xs font-medium text-[#334b6b]"
              title={userEmail}
            >
              {userEmail}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-label="ออกจากระบบ"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-3.5 text-sm font-medium text-[#334b6b] transition hover:border-[#0369a1]/30 hover:bg-[#f7fafd] hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSigningOut ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#0369a1]" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">ออกจากระบบ</span>
          </button>
        </div>
      </div>

      <div className="border-t border-[#dde7f3]/70 bg-[#f7fafd]/80 px-4 py-1.5 sm:hidden">
        <div className="flex items-center gap-1.5 text-xs text-[#627894]">
          <User className="h-3.5 w-3.5 shrink-0 text-[#0369a1]" />
          <span className="truncate">{userEmail}</span>
        </div>
      </div>
    </header>
  );
}
