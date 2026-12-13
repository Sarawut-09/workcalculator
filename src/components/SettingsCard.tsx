"use client";

import { useState } from "react";
import { Check, Loader2, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import type { UserSettingsInput } from "@/types/work";

interface SettingsCardProps {
  defaultRate: number;
  autoBreakDeduction: boolean;
  isLoading: boolean;
  isSaving: boolean;
  onUpdateSettings: (next: UserSettingsInput) => void;
}

export function SettingsCard({
  defaultRate,
  autoBreakDeduction,
  isLoading,
  isSaving,
  onUpdateSettings,
}: SettingsCardProps) {
  const [draftRateText, setDraftRateText] = useState<string | null>(null);
  const displayedRateText = draftRateText ?? String(defaultRate);

  const handleRateChange = (rawValue: string) => {
    setDraftRateText(rawValue);
    const parsed = Number.parseFloat(rawValue);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateSettings({
        default_rate: parsed,
        auto_break_deduction: autoBreakDeduction,
      });
    }
  };

  const handleRateBlur = () => {
    setDraftRateText(null);
  };

  const handleToggleBreak = () => {
    onUpdateSettings({
      default_rate: defaultRate,
      auto_break_deduction: !autoBreakDeduction,
    });
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs">
        <div className="h-5 w-36 animate-pulse rounded bg-[#dde7f3]/70" />
        <div className="mt-4 h-11 w-full animate-pulse rounded-xl bg-[#f3f7fc]" />
        <div className="mt-4 h-16 w-full animate-pulse rounded-xl bg-[#f3f7fc]" />
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
            <SlidersHorizontal className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-base font-bold text-[#0f1f38]">ตั้งค่าเริ่มต้น</h2>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#627894]">
          {isSaving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284c7]" />
              <span>กำลังบันทึก...</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>บันทึกอัตโนมัติ</span>
            </>
          )}
        </span>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="default-hourly-rate"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            อัตราค่าจ้างเริ่มต้น (บาท/ชม.)
          </label>
          <div className="relative">
            <input
              id="default-hourly-rate"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={displayedRateText}
              onBlur={handleRateBlur}
              onChange={(event) => handleRateChange(event.target.value)}
              placeholder="100"
              className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] pl-4 pr-20 text-sm font-semibold text-[#0f1f38] tabular-nums transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#627894]">
              บาท/ชม.
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={autoBreakDeduction}
          onClick={handleToggleBreak}
          className={cn(
            "flex min-h-[44px] w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition",
            autoBreakDeduction
              ? "border-[#0284c7]/35 bg-[#f0f9ff]/70"
              : "border-[#dde7f3] bg-[#f7fafd]"
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#0f1f38]">
              หักเวลารายวันอัตโนมัติ (พักเที่ยง)
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#627894]">
              หักออก 1 ชั่วโมง (60 นาที) อัตโนมัติเมื่อทำงานครบ 5 ชั่วโมง (300
              นาที) ขึ้นไป
            </p>
          </div>

          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
              autoBreakDeduction ? "bg-[#0369a1]" : "bg-[#cbd5e1]"
            )}
          >
            <span
              className={cn(
                "h-5 w-5 rounded-full bg-white shadow-xs transition-transform",
                autoBreakDeduction ? "translate-x-5" : "translate-x-0"
              )}
            />
          </span>
        </button>
      </div>
    </section>
  );
}
