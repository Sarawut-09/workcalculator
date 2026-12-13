"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

type AuthMode = "signin" | "signup" | "forgot";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง";
  }
  if (lower.includes("email not confirmed")) {
    return "กรุณายืนยันอีเมลผ่านลิงก์ที่ส่งไปยังกล่องจดหมายก่อนเข้าสู่ระบบ";
  }
  if (lower.includes("user already registered")) {
    return "อีเมลนี้ถูกลงทะเบียนไว้ในระบบแล้ว กรุณาเข้าสู่ระบบ";
  }
  if (lower.includes("password should be at least")) {
    return "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "มีการส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง";
  }
  if (lower.includes("invalid email")) {
    return "รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง";
  }
  return message || "เกิดข้อผิดพลาดในการยืนยันตัวตน กรุณาลองใหม่อีกครั้ง";
}

function GoogleIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [urlErrorDismissed, setUrlErrorDismissed] = useState(false);

  const urlErrorParam = searchParams.get("error");
  const activeStatusMessage =
    statusMessage ??
    (!urlErrorDismissed && urlErrorParam
      ? { type: "error" as const, text: translateAuthError(urlErrorParam) }
      : null);

  useEffect(() => {
    if (urlErrorParam) {
      toast.error(translateAuthError(urlErrorParam));
    }
  }, [urlErrorParam]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStatusMessage(null);
    setUrlErrorDismissed(true);
    setPassword("");
    setConfirmPassword("");
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setStatusMessage(null);
    setUrlErrorDismissed(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });
      if (error) {
        const message = translateAuthError(error.message);
        setStatusMessage({ type: "error", text: message });
        toast.error(message);
        setIsGoogleLoading(false);
      }
    } catch {
      const message = "ไม่สามารถเชื่อมต่อ Google OAuth ได้ กรุณาลองใหม่อีกครั้ง";
      setStatusMessage({ type: "error", text: message });
      toast.error(message);
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setUrlErrorDismissed(true);

    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setStatusMessage({ type: "error", text: "กรุณากรอกอีเมลของคุณ" });
      return;
    }

    if (mode !== "forgot" && password.length < 6) {
      setStatusMessage({
        type: "error",
        text: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร",
      });
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setStatusMessage({
        type: "error",
        text: "รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          const message = translateAuthError(error.message);
          setStatusMessage({ type: "error", text: message });
          toast.error(message);
          return;
        }
        toast.success("เข้าสู่ระบบสำเร็จ");
        router.replace("/");
        router.refresh();
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          const message = translateAuthError(error.message);
          setStatusMessage({ type: "error", text: message });
          toast.error(message);
          return;
        }

        if (data.session) {
          toast.success("สมัครสมาชิกและเข้าสู่ระบบสำเร็จ");
          router.replace("/");
          router.refresh();
          return;
        }

        const successMsg =
          "สร้างบัญชีเรียบร้อยแล้ว กรุณาตรวจสอบอีเมลของคุณเพื่อกดลิงก์ยืนยันก่อนเข้าสู่ระบบ";
        setStatusMessage({ type: "success", text: successMsg });
        toast.success("ส่งลิงก์ยืนยันไปยังอีเมลของคุณแล้ว");
        setPassword("");
        setConfirmPassword("");
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        }
      );

      if (error) {
        const message = translateAuthError(error.message);
        setStatusMessage({ type: "error", text: message });
        toast.error(message);
        return;
      }

      const resetMsg =
        "ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องจดหมายหรือโฟลเดอร์สแปม";
      setStatusMessage({ type: "success", text: resetMsg });
      toast.success("ส่งลิงก์รีเซ็ตรหัสผ่านเรียบร้อยแล้ว");
    } catch {
      const message = "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์ กรุณาลองใหม่";
      setStatusMessage({ type: "error", text: message });
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f7fc] lg:flex-row">
      {/* Left Brand Showcase Panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#0369a1] px-6 py-10 text-white lg:w-[46%] lg:px-12 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0284c7]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-sky-900/50 blur-3xl"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl font-bold text-[#0369a1] shadow-md">
              ฿
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                work calculator
              </h1>
              <p className="text-xs text-sky-100/90">
                ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ
              </p>
            </div>
          </div>

          <div className="mt-10 max-w-md lg:mt-16">
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
              บริหารชั่วโมงทำงานพาร์ทไทม์และรายได้รายเดือนอย่างแม่นยำ
            </h2>
            <p className="mt-3.5 text-sm leading-relaxed text-sky-100/90">
              บันทึกเวลาเข้า-ออกงานได้ละเอียดระดับนาที รองรับกะข้ามเที่ยงคืน
              หักเวลาพักอัตโนมัติ คำนวณ OT พิเศษ
              พร้อมส่งออกรายงาน Excel และพิมพ์สรุป A4 ได้ทันที
            </p>
          </div>

          <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-1">
            <div className="flex items-start gap-3.5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Clock className="h-4.5 w-4.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  คำนวณเวลาจริงระดับนาที
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-sky-100/85">
                  ไม่ตัดเศษนาที รองรับกะดึกข้ามเที่ยงคืน
                  และระบบหักเวลาพัก 1 ชม. เมื่อทำงานครบ 5 ชม. ขึ้นไป
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Calculator className="h-4.5 w-4.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  สรุปยอดรายเดือนและรายปีแบบเรียลไทม์
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-sky-100/85">
                  แยกประวัติย้อนหลังชัดเจน พร้อมสถิติรายได้สูงสุด
                  และค่าจ้างเฉลี่ยต่อชั่วโมง
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:col-span-2 lg:col-span-1">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <FileSpreadsheet className="h-4.5 w-4.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  ส่งออกรายงาน CSV และพิมพ์ PDF ระดับมืออาชีพ
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-sky-100/85">
                  เปิดไฟล์ภาษาไทยใน Excel ไม่เพี้ยน
                  พร้อมจัดเก็บข้อมูลบนคลาวด์อย่างปลอดภัยด้วย Row Level Security
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-10 flex items-center gap-2 text-xs text-sky-100/80">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>ข้อมูลทั้งหมดแยกสิทธิ์การเข้าถึงเฉพาะเจ้าของบัญชีเท่านั้น</span>
        </div>
      </aside>

      {/* Right Authentication Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 lg:py-14">
        <div className="w-full max-w-[440px]">
          <div className="rounded-2xl border border-[#dde7f3] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#0f1f38]">
                {mode === "signin" && "เข้าสู่ระบบบัญชีของคุณ"}
                {mode === "signup" && "สร้างบัญชีผู้ใช้งานใหม่"}
                {mode === "forgot" && "รีเซ็ตรหัสผ่าน"}
              </h2>
              <p className="mt-1 text-sm text-[#627894]">
                {mode === "signin" &&
                  "ลงชื่อเข้าใช้เพื่อซิงก์และจัดการชั่วโมงทำงานของคุณ"}
                {mode === "signup" &&
                  "เริ่มต้นบันทึกชั่วโมงทำงานและคำนวณรายได้ฟรี"}
                {mode === "forgot" &&
                  "กรอกอีเมลที่ใช้สมัคร ระบบจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้คุณ"}
              </p>
            </div>

            {/* Mode Switcher Tabs */}
            {mode !== "forgot" && (
              <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#dde7f3] bg-[#f7fafd] p-1">
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className={cn(
                    "min-h-[40px] rounded-lg text-sm font-medium transition",
                    mode === "signin"
                      ? "bg-white text-[#0369a1] shadow-sm ring-1 ring-[#dde7f3]"
                      : "text-[#627894] hover:text-[#0f1f38]"
                  )}
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={cn(
                    "min-h-[40px] rounded-lg text-sm font-medium transition",
                    mode === "signup"
                      ? "bg-white text-[#0369a1] shadow-sm ring-1 ring-[#dde7f3]"
                      : "text-[#627894] hover:text-[#0f1f38]"
                  )}
                >
                  สมัครสมาชิก
                </button>
              </div>
            )}

            {/* Google OAuth Button */}
            {mode !== "forgot" && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isSubmitting}
                  className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl border border-[#dde7f3] bg-white px-4 text-sm font-semibold text-[#0f1f38] shadow-xs transition hover:bg-[#f7fafd] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin text-[#0369a1]" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>ดำเนินการต่อด้วย Google</span>
                </button>

                <div className="relative my-6 flex items-center">
                  <div className="flex-1 border-t border-[#dde7f3]" />
                  <span className="px-3 text-xs font-medium text-[#627894]">
                    หรือใช้อีเมลและรหัสผ่าน
                  </span>
                  <div className="flex-1 border-t border-[#dde7f3]" />
                </div>
              </>
            )}

            {/* Inline Status Alert */}
            {activeStatusMessage && (
              <div
                role="alert"
                className={cn(
                  "mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed",
                  activeStatusMessage.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                )}
              >
                {activeStatusMessage.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <span>{activeStatusMessage.text}</span>
              </div>
            )}

            {/* Email / Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
                >
                  อีเมล
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#627894]" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] pl-10 pr-4 text-sm text-[#0f1f38] placeholder:text-[#627894]/70 transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
                  />
                </div>
              </div>

              {mode !== "forgot" && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="text-xs font-semibold text-[#334b6b]"
                    >
                      รหัสผ่าน
                    </label>
                    {mode === "signin" && (
                      <button
                        type="button"
                        onClick={() => switchMode("forgot")}
                        className="text-xs font-medium text-[#0369a1] transition hover:text-[#075985] hover:underline"
                      >
                        ลืมรหัสผ่าน?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#627894]" />
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        mode === "signin" ? "current-password" : "new-password"
                      }
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="อย่างน้อย 6 ตัวอักษร"
                      className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] pl-10 pr-11 text-sm text-[#0f1f38] placeholder:text-[#627894]/70 transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"
                      }
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#627894] transition hover:bg-[#e0f2fe]/60 hover:text-[#0369a1]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
                  >
                    ยืนยันรหัสผ่าน
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#627894]" />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="กรอกรหัสผ่านอีกครั้ง"
                      className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] pl-10 pr-4 text-sm text-[#0f1f38] placeholder:text-[#627894]/70 transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isGoogleLoading}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0369a1] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>กำลังดำเนินการ...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {mode === "signin" && "เข้าสู่ระบบ"}
                      {mode === "signup" && "สมัครสมาชิก"}
                      {mode === "forgot" && "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {mode === "forgot" && (
              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="inline-flex min-h-[40px] items-center justify-center text-sm font-medium text-[#0369a1] transition hover:text-[#075985] hover:underline"
                >
                  กลับไปหน้าเข้าสู่ระบบ
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
