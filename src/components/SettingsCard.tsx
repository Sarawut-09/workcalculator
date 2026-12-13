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
      <div className="surface-card rounded-3xl p-5">
        <div className="h-5 w-32 animate-pulse rounded bg-[#d8e4f2]/70" />
        <div className="mt-4 h-12 w-full animate-pulse rounded-2xl bg-[#f3f8fd]" />
        <div className="mt-3 h-16 w-full animate-pulse rounded-2xl bg-[#f3f8fd]" />
      </div>
    );
  }

  return (
    <section className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e0f2fe] to-[#bae6fd]/60 text-[#0369a1]">
            <SlidersHorizontal className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-base font-bold text-[#0c1b33]">ตั้งค่าเริ่มต้น</h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f9fe] px-2.5 py-1 text-[11px] font-semibold text-[#607795]">
          {isSaving ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-[#0ea5e9]" />
              <span>กำลังบันทึก</span>
            </>
          ) : (
            <>
              <Check className="h-3 w-3 text-emerald-600" />
              <span>อัตโนมัติ</span>
            </>
          )}
        </span>
      </div>

      <div className="mt-4 space-y-3.5">
        <div>
          <label
            htmlFor="default-hourly-rate"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            ค่าจ้างเริ่มต้น (บาท/ชม.)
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
              className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-4 pr-20 text-sm font-bold text-[#0c1b33] tabular-nums transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#607795]">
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
            "flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99]",
            autoBreakDeduction
              ? "border-[#0ea5e9]/40 bg-gradient-to-r from-[#f0f9ff] to-[#e0f2fe]/45"
              : "border-[#d8e4f2] bg-[#f5f9fe]"
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#0c1b33]">
              หักพักเที่ยงอัตโนมัติ
            </p>
            <p className="mt-0.5 text-xs text-[#607795]">
              หัก 1 ชม. เมื่อทำงานครบ 5 ชม. ขึ้นไป
            </p>
          </div>

          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
              autoBreakDeduction
                ? "bg-gradient-to-r from-[#0369a1] to-[#0ea5e9]"
                : "bg-[#cbd5e1]"
            )}
          >
            <span
              className={cn(
                "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                autoBreakDeduction ? "translate-x-5" : "translate-x-0"
              )}
            />
          </span>
        </button>
      </div>
    </section>
  );
}
