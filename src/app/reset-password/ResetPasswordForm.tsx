"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/BrandLogo";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    const checkSession = async () => {
      const { data } = await supabase.auth.getUser();
      if (mounted) {
        setHasValidSession(Boolean(data.user));
        setIsCheckingSession(false);
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setHasValidSession(Boolean(session?.user));
        setIsCheckingSession(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (password.length < 6) {
      setErrorMessage("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        const message =
          error.message || "ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาลองใหม่อีกครั้ง";
        setErrorMessage(message);
        toast.error(message);
        return;
      }

      setIsCompleted(true);
      toast.success("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
      window.setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 1200);
    } catch {
      const message = "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-7">
        <BrandLogo variant="light" size="md" />
      </div>

      <div className="surface-card w-full max-w-[430px] rounded-3xl p-6 sm:p-8">
        {isCheckingSession ? (
          <div className="flex flex-col items-center py-8 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#0369a1]" />
            <p className="mt-3 text-sm text-[#607795]">
              กำลังตรวจสอบลิงก์รีเซ็ตรหัสผ่าน...
            </p>
          </div>
        ) : isCompleted ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0c1b33]">
              ตั้งรหัสผ่านใหม่สำเร็จ
            </h2>
            <p className="mt-1.5 text-sm text-[#607795]">
              กำลังนำคุณเข้าสู่หน้า Dashboard...
            </p>
          </div>
        ) : !hasValidSession ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0c1b33]">
              ลิงก์หมดอายุหรือไม่ถูกต้อง
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#607795]">
              กรุณาขอลิงก์รีเซ็ตรหัสผ่านใหม่อีกครั้งจากหน้าเข้าสู่ระบบ
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#062849] via-[#0369a1] to-[#0284c7] px-4 text-sm font-semibold text-white transition hover:brightness-110"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>กลับไปหน้าเข้าสู่ระบบ</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0c1b33]">
                  ตั้งรหัสผ่านใหม่
                </h2>
                <p className="mt-0.5 text-xs text-[#607795]">
                  กำหนดรหัสผ่านใหม่ความยาวอย่างน้อย 6 ตัวอักษร
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
                >
                  รหัสผ่านใหม่
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#607795]" />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-10 pr-12 text-sm text-[#0c1b33] placeholder:text-[#607795]/70 transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[#607795] transition hover:bg-[#e0f2fe]/60 hover:text-[#0369a1]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
                >
                  ยืนยันรหัสผ่านใหม่
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#607795]" />
                  <input
                    id="confirm-new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                    className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-10 pr-4 text-sm text-[#0c1b33] placeholder:text-[#607795]/70 transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#062849] via-[#0369a1] to-[#0284c7] px-4 text-sm font-semibold text-white shadow-md shadow-[#0369a1]/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>กำลังบันทึกรหัสผ่าน...</span>
                  </>
                ) : (
                  <span>บันทึกรหัสผ่านใหม่</span>
                )}
              </button>
            </form>

            <div className="mt-5 text-center">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-sm font-medium text-[#607795] transition hover:text-[#0369a1]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>กลับไปหน้าเข้าสู่ระบบ</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
