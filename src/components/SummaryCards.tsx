"use client";

import { CalendarDays, Clock, TrendingUp, Wallet } from "lucide-react";
import {
  formatCurrency,
  formatDecimal,
  formatMinutesThai,
} from "@/lib/calculations";
import type { PeriodMode, PeriodSummary } from "@/types/work";

interface SummaryCardsProps {
  mode: PeriodMode;
  summary: PeriodSummary;
  isLoading: boolean;
}

export function SummaryCards({ mode, summary, isLoading }: SummaryCardsProps) {
  if (isLoading) {
    return (
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="col-span-2 h-32 animate-pulse rounded-3xl bg-[#0369a1]/20 sm:col-span-1" />
        <div className="h-32 animate-pulse rounded-3xl bg-white/80" />
        <div className="h-32 animate-pulse rounded-3xl bg-white/80" />
        <div className="col-span-2 h-24 animate-pulse rounded-3xl bg-white/80 sm:col-span-1 sm:h-32" />
      </section>
    );
  }

  return (
    <section className="print-summary-grid grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {/* Card 1: Hero Total Earnings (Ocean-to-Cyan Fintech Gradient) */}
      <div className="print-card surface-card-hover relative col-span-2 overflow-hidden rounded-3xl bg-gradient-to-br from-[#062849] via-[#0369a1] to-[#0284c7] p-5 text-white shadow-lg shadow-[#0369a1]/20 sm:col-span-1">
        <div
          aria-hidden="true"
          className="no-print pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-300/25 blur-2xl"
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-sky-100/90">
            {mode === "monthly" ? "รายได้รวมเดือนนี้" : "รายได้รวมปีนี้"}
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-cyan-200 backdrop-blur-sm">
            <Wallet className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="relative z-10 mt-3 text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-2xl xl:text-[28px]">
          ฿{formatCurrency(summary.totalEarnings)}
        </p>
        <p className="relative z-10 mt-1 text-xs font-medium text-sky-100/80 tabular-nums">
          {summary.totalExtraPay > 0
            ? `รวมค่าอื่นๆ +฿${formatDecimal(summary.totalExtraPay)}`
            : "บาท · รวมเวลาปกติและ OT"}
        </p>
      </div>

      {/* Card 2: Total Working Time */}
      <div className="print-card surface-card surface-card-hover rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#607795]">เวลาทำงานรวม</p>
          <div className="no-print flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7] sm:h-9 sm:w-9 sm:rounded-2xl">
            <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-lg font-extrabold tracking-tight text-[#0c1b33] tabular-nums sm:text-2xl">
          {formatMinutesThai(summary.totalMinutesForPay)}
        </p>
        <p className="mt-1 truncate text-[11px] font-medium text-[#607795] tabular-nums sm:text-xs">
          {summary.totalOtHours > 0
            ? `OT +${formatDecimal(summary.totalOtHours)} ชม.`
            : `${formatDecimal(summary.totalHoursForPay)} ชม. สุทธิ`}
        </p>
      </div>

      {/* Card 3: Recorded Days */}
      <div className="print-card surface-card surface-card-hover rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#607795]">วันที่บันทึก</p>
          <div className="no-print flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-9 sm:w-9 sm:rounded-2xl">
            <CalendarDays className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-lg font-extrabold tracking-tight text-[#0c1b33] tabular-nums sm:text-2xl">
          {summary.distinctDaysCount.toLocaleString("th-TH")}{" "}
          <span className="text-sm font-semibold text-[#334b6b] sm:text-base">
            วัน
          </span>
        </p>
        <p className="mt-1 truncate text-[11px] font-medium text-[#607795] tabular-nums sm:text-xs">
          ทั้งหมด {summary.recordCount.toLocaleString("th-TH")} รายการ
        </p>
      </div>

      {/* Card 4: Average Hourly Rate */}
      <div className="print-card surface-card surface-card-hover col-span-2 flex items-center justify-between rounded-3xl p-4 sm:col-span-1 sm:block sm:p-5">
        <div className="flex items-center gap-3 sm:block">
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 sm:hidden">
            <TrendingUp className="h-4.5 w-4.5" />
          </div>
          <div className="sm:flex sm:items-center sm:justify-between sm:gap-2">
            <p className="text-xs font-semibold text-[#607795]">
              อัตราค่าจ้างเฉลี่ย
            </p>
            <div className="no-print hidden h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 sm:flex">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="text-[11px] text-[#607795] sm:hidden">บาท / ชั่วโมง</p>
        </div>

        <div className="text-right sm:mt-3 sm:text-left">
          <p className="text-xl font-extrabold tracking-tight text-[#0c1b33] tabular-nums sm:text-2xl">
            ฿{formatCurrency(summary.averageHourlyRate)}
          </p>
          <p className="mt-1 hidden text-xs font-medium text-[#607795] sm:block">
            บาท / ชั่วโมง
          </p>
        </div>
      </div>
    </section>
  );
}
