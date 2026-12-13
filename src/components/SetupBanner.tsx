"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  FileCode2,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Terminal,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { SupabaseEnvStatus } from "@/lib/supabase/config";

interface SetupBannerProps {
  envStatus: SupabaseEnvStatus;
  compact?: boolean;
}

const ENV_TEMPLATE = `NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key`;

export function SetupBanner({ envStatus, compact = false }: SetupBannerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopied(true);
      toast.success("คัดลอกตัวอย่างไฟล์ .env.local แล้ว");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("ไม่สามารถคัดลอกได้ กรุณาคัดลอกข้อความด้วยตนเอง");
    }
  };

  if (compact) {
    return (
      <div className="rounded-xl border border-[#dde7f3] bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e0f2fe] text-[#0369a1]">
            <Database className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-[#0f1f38]">
              ยังไม่ได้เชื่อมต่อฐานข้อมูล Supabase
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#627894]">
              กรุณาตั้งค่าตัวแปร{" "}
              <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-[#0369a1]">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              และ{" "}
              <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-[#0369a1]">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              ในไฟล์{" "}
              <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-[#0f1f38]">
                .env.local
              </code>{" "}
              แล้วรีสตาร์ตเซิร์ฟเวอร์
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f7fc] text-[#0f1f38]">
      <header className="sticky top-0 z-30 border-b border-[#dde7f3] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0369a1] text-xl font-bold text-white shadow-sm">
              ฿
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#0f1f38] sm:text-lg">
                work calculator
              </h1>
              <p className="text-xs text-[#627894]">
                ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ
              </p>
            </div>
          </div>
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-4 text-sm font-medium text-[#0369a1] transition hover:bg-[#f7fafd]"
          >
            <span>ไปที่ Supabase</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="overflow-hidden rounded-2xl border border-[#dde7f3] bg-white shadow-sm">
          <div className="border-b border-[#dde7f3] bg-[#f7fafd] px-6 py-6 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0369a1] text-white shadow-sm">
                  <Database className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0284c7]">
                    Initial Configuration Guide
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#0f1f38] sm:text-2xl">
                    ตั้งค่าการเชื่อมต่อ Supabase ก่อนเริ่มใช้งาน
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#334b6b]">
                    ระบบตรวจพบว่ายังไม่ได้กำหนดค่า Environment Variables ในไฟล์{" "}
                    <code className="rounded bg-white px-1.5 py-0.5 text-xs font-medium text-[#0369a1] ring-1 ring-[#dde7f3]">
                      .env.local
                    </code>{" "}
                    กรุณาทำตาม 4 ขั้นตอนด้านล่างเพื่อเชื่อมต่อฐานข้อมูลและระบบสมาชิกจริง
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0369a1] px-4 text-sm font-medium text-white transition hover:bg-[#075985]"
              >
                <RefreshCw className="h-4 w-4" />
                <span>ตรวจสอบอีกครั้ง</span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-8 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-[#dde7f3] bg-[#f7fafd] px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <KeyRound className="h-4 w-4 text-[#0369a1]" />
                  <div>
                    <p className="text-xs font-semibold text-[#0f1f38]">
                      NEXT_PUBLIC_SUPABASE_URL
                    </p>
                    <p className="text-xs text-[#627894]">
                      Project URL จาก Supabase Settings
                    </p>
                  </div>
                </div>
                {envStatus.hasUrl ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    พร้อมใช้งาน
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                    <XCircle className="h-3.5 w-3.5" />
                    ยังไม่ตั้งค่า
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#dde7f3] bg-[#f7fafd] px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 text-[#0369a1]" />
                  <div>
                    <p className="text-xs font-semibold text-[#0f1f38]">
                      NEXT_PUBLIC_SUPABASE_ANON_KEY
                    </p>
                    <p className="text-xs text-[#627894]">
                      Public anon / publishable key
                    </p>
                  </div>
                </div>
                {envStatus.hasAnonKey ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    พร้อมใช้งาน
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                    <XCircle className="h-3.5 w-3.5" />
                    ยังไม่ตั้งค่า
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-xl border border-[#dde7f3] p-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-xs font-bold text-white tabular-nums">
                    1
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#0f1f38]">
                      สร้างโปรเจกต์ Supabase และรันสคริปต์ฐานข้อมูล
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#334b6b]">
                      สร้างโปรเจกต์ฟรีที่{" "}
                      <span className="font-medium text-[#0369a1]">
                        supabase.com
                      </span>{" "}
                      จากนั้นเปิดเมนู{" "}
                      <span className="font-medium text-[#0f1f38]">
                        SQL Editor
                      </span>{" "}
                      คัดลอกคำสั่ง SQL ทั้งหมดจากไฟล์{" "}
                      <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-xs font-medium text-[#0369a1]">
                        supabase/migrations/001_init.sql
                      </code>{" "}
                      แล้วกด Run เพื่อสร้างตาราง{" "}
                      <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-xs text-[#0f1f38]">
                        user_settings
                      </code>
                      ,{" "}
                      <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-xs text-[#0f1f38]">
                        work_records
                      </code>
                      , Index และนโยบายความปลอดภัย RLS
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#dde7f3] p-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-xs font-bold text-white tabular-nums">
                    2
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#0f1f38]">
                        สร้างไฟล์ .env.local ที่โฟลเดอร์หลักของโปรเจกต์
                      </h3>
                      <button
                        type="button"
                        onClick={handleCopyEnv}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#dde7f3] bg-[#f7fafd] px-3 text-xs font-medium text-[#0369a1] transition hover:bg-[#e0f2fe]"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>คัดลอกแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>คัดลอกตัวอย่าง</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#334b6b]">
                      นำ Project URL และ Anon Key จากเมนู{" "}
                      <span className="font-medium text-[#0f1f38]">
                        Project Settings &rarr; API
                      </span>{" "}
                      มาวางในไฟล์{" "}
                      <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-xs font-medium text-[#0369a1]">
                        .env.local
                      </code>
                    </p>
                    <pre className="mt-3 overflow-x-auto rounded-xl border border-[#dde7f3] bg-[#0f1f38] p-4 font-mono text-xs leading-relaxed text-sky-100">
                      {ENV_TEMPLATE}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#dde7f3] p-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-xs font-bold text-white tabular-nums">
                    3
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#0f1f38]">
                      ตั้งค่า Redirect URLs สำหรับยืนยันอีเมลและ Google OAuth
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#334b6b]">
                      ในหน้า{" "}
                      <span className="font-medium text-[#0f1f38]">
                        Authentication &rarr; URL Configuration
                      </span>{" "}
                      เพิ่ม{" "}
                      <code className="rounded bg-[#f3f7fc] px-1.5 py-0.5 text-xs text-[#0369a1]">
                        http://localhost:3000/auth/callback
                      </code>{" "}
                      ลงในรายการ Redirect URLs (และเปิดใช้งาน Google Provider
                      หากต้องการเข้าสู่ระบบด้วย Google)
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#dde7f3] p-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-xs font-bold text-white tabular-nums">
                    4
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#0f1f38]">
                      รีสตาร์ตเซิร์ฟเวอร์พัฒนาแล้วรีเฟรชหน้าเว็บ
                    </h3>
                    <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#dde7f3] bg-[#f7fafd] px-3.5 py-2.5 font-mono text-xs text-[#0f1f38]">
                      <Terminal className="h-4 w-4 text-[#0369a1]" />
                      <span>npm run dev</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#dde7f3] bg-[#f7fafd] px-4 py-3 text-xs text-[#334b6b]">
              <FileCode2 className="h-4 w-4 shrink-0 text-[#0369a1]" />
              <span>
                ดูคู่มือการตั้งค่าแบบละเอียดครบทุกขั้นตอน (รวมถึง Google OAuth
                และวิธีนำขึ้น Vercel) ได้ที่ไฟล์{" "}
                <strong className="text-[#0f1f38]">SETUP.md</strong>{" "}
                ในโปรเจกต์นี้
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
