"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, User } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/BrandLogo";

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
    <header className="no-print sticky top-0 z-30 border-b border-[#d8e4f2]/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <BrandLogo variant="light" size="sm" />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-[#d8e4f2] bg-[#f5f9fe] px-3.5 py-2 sm:flex">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#062849] to-[#0284c7] text-white">
              <User className="h-3.5 w-3.5" />
            </span>
            <span
              className="max-w-[190px] truncate text-xs font-semibold text-[#334b6b]"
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
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#d8e4f2] bg-white px-3.5 text-sm font-semibold text-[#334b6b] transition hover:border-rose-200 hover:bg-rose-50/70 hover:text-rose-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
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

      {/* Ultra-compact mobile user strip */}
      <div className="border-t border-[#d8e4f2]/60 bg-[#f5f9fe]/75 px-4 py-1.5 sm:hidden">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#607795]">
          <User className="h-3 w-3 shrink-0 text-[#0369a1]" />
          <span className="truncate">{userEmail}</span>
        </div>
      </div>
    </header>
  );
}
