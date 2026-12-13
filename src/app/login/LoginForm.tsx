"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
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
  Sparkles,
  TrendingUp,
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
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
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

  const handleStageMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-py * 10).toFixed(2)),
      y: Number((px * 12).toFixed(2)),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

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
      {/* Left 3D Interactive Brand Showcase (Concise & Modern) */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#07192f] via-[#06345a] to-[#0369a1] px-6 py-8 text-white lg:w-[48%] lg:px-12 lg:py-12">
        {/* Subtle Tech Grid + GPU Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(125,211,252,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.18) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div
          aria-hidden="true"
          className="animate-pulse-glow pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#38bdf8]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#0284c7]/30 blur-3xl"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="h-11 w-20 overflow-hidden rounded-xl border border-white/25 bg-white/95 shadow-lg">
            <img
              src="/logo.jpg"
              alt="work calculator logo"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              work calculator
            </h1>
            <p className="text-xs text-sky-200/85">
              Smart Shift &amp; Income Tracker
            </p>
          </div>
        </div>

        {/* Concise Headline + 3D Floating Card Stage */}
        <div className="relative z-10 my-8 lg:my-0">
          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-sky-100 backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-sky-300" />
              แม่นยำระดับนาที · ซิงก์คลาวด์ทันที
            </span>
            <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              คำนวณรายได้พาร์ทไทม์
              <span className="block bg-gradient-to-r from-sky-200 to-cyan-300 bg-clip-text text-transparent">
                ครบ จบ ในหน้าเดียว
              </span>
            </h2>
            <p className="mt-3 text-sm text-sky-100/80">
              บันทึกเวลาทำงาน หักพักอัตโนมัติ คำนวณ OT และส่งออกรายงานได้ทันที
            </p>
          </div>

          {/* 3D Interactive Perspective Card (Desktop & Tablet) */}
          <div
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            className="perspective-1200 relative mt-8 hidden sm:block"
          >
            <div
              className="preserve-3d relative mx-auto max-w-[390px] transition-transform duration-300 ease-out lg:mx-0"
              style={{
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
            >
              {/* Main 3D Glass Card */}
              <div className="animate-float-3d rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-sky-200/85">
                      รายได้สะสมเดือนนี้
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-white tabular-nums">
                      ฿18,450.00
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400/20 text-sky-200 ring-1 ring-sky-300/30">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>

                {/* Mini Animated Bar Visual */}
                <div className="mt-5 grid grid-cols-7 items-end gap-2 pt-2">
                  {[42, 68, 55, 84, 72, 95, 64].map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className="w-full overflow-hidden rounded-md bg-white/10">
                        <div
                          className={cn(
                            "w-full rounded-md transition-all duration-500",
                            i === 5
                              ? "bg-gradient-to-t from-sky-400 to-cyan-200"
                              : "bg-sky-300/55"
                          )}
                          style={{ height: `${Math.round(h * 0.48)}px` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-sky-100/85 tabular-nums">
                  <span>142 ชม. 30 นาที</span>
                  <span className="font-semibold text-cyan-200">
                    +OT 12.5 ชม.
                  </span>
                </div>
              </div>

              {/* Floating Secondary 3D Chip */}
              <div className="animate-float-3d-secondary pointer-events-none absolute -bottom-4 -right-4 rounded-xl border border-white/25 bg-[#0f294a]/90 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/20 text-emerald-300">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div className="tabular-nums">
                    <p className="text-[10px] text-sky-200/80">กะล่าสุด</p>
                    <p className="text-xs font-bold text-white">
                      08:30 - 17:30 · ฿960
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Compact Feature Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-50 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-sky-300" />
              กะข้ามคืน &amp; หักพักอัตโนมัติ
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-50 backdrop-blur-sm">
              <FileSpreadsheet className="h-3.5 w-3.5 text-sky-300" />
              ส่งออก Excel / พิมพ์ A4
            </span>
          </div>
        </div>

        {/* Footer Security Badge */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-sky-200/75">
          <ShieldCheck className="h-4 w-4 shrink-0 text-sky-300" />
          <span>ข้อมูลเข้ารหัสและแยกสิทธิ์เฉพาะบัญชีของคุณ</span>
        </div>
      </aside>

      {/* Right Authentication Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 lg:py-14">
        <div className="w-full max-w-[440px]">
          <div className="rounded-2xl border border-[#dde7f3] bg-white p-6 shadow-lg shadow-sky-900/5 sm:p-8">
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

            {mode !== "forgot" && (
              <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#dde7f3] bg-[#f7fafd] p-1">
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className={cn(
                    "min-h-[40px] rounded-lg text-sm font-semibold transition",
                    mode === "signin"
                      ? "bg-white text-[#0369a1] shadow-xs ring-1 ring-[#dde7f3]"
                      : "text-[#627894] hover:text-[#0f1f38]"
                  )}
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={cn(
                    "min-h-[40px] rounded-lg text-sm font-semibold transition",
                    mode === "signup"
                      ? "bg-white text-[#0369a1] shadow-xs ring-1 ring-[#dde7f3]"
                      : "text-[#627894] hover:text-[#0f1f38]"
                  )}
                >
                  สมัครสมาชิก
                </button>
              </div>
            )}

            {mode !== "forgot" && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isSubmitting}
                  className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl border border-[#dde7f3] bg-white px-4 text-sm font-semibold text-[#0f1f38] shadow-xs transition hover:border-[#0284c7]/40 hover:bg-[#f7fafd] disabled:cursor-not-allowed disabled:opacity-60"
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
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0369a1] to-[#0284c7] px-4 text-sm font-semibold text-white shadow-sm shadow-sky-900/15 transition hover:from-[#075985] hover:to-[#0369a1] disabled:cursor-not-allowed disabled:opacity-60"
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
