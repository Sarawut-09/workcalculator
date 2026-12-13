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
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={
              idx === 0 || idx === 3
                ? "col-span-2 rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs sm:col-span-1"
                : "rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs"
            }
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 animate-pulse rounded bg-[#dde7f3]/70" />
              <div className="h-9 w-9 animate-pulse rounded-xl bg-[#f3f7fc]" />
            </div>
            <div className="mt-4 h-8 w-32 animate-pulse rounded-lg bg-[#dde7f3]/70" />
            <div className="mt-2 h-3.5 w-20 animate-pulse rounded bg-[#f3f7fc]" />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="print-summary-grid grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {/* Primary Hero Earnings Card */}
      <div className="print-card relative col-span-2 overflow-hidden rounded-2xl border border-[#0369a1] bg-gradient-to-br from-[#07192f] via-[#064e82] to-[#0284c7] p-5 text-white shadow-md shadow-sky-900/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:col-span-1 print:border-[#cbd5e1] print:bg-none print:text-[#0f1f38]">
        <div
          aria-hidden="true"
          className="no-print pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sky-300/20 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-sky-100 print:text-[#627894]">
            {mode === "monthly" ? "รายได้รวมเดือนนี้" : "รายได้รวมปีนี้"}
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
            <Wallet className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="relative mt-3 text-2xl font-extrabold tracking-tight text-white tabular-nums sm:text-[26px] print:text-[#0369a1]">
          ฿{formatCurrency(summary.totalEarnings)}
        </p>
        <p className="relative mt-1 text-xs text-sky-100/85 print:text-[#627894]">
          รวมค่าทำงานปกติและ OT
        </p>
      </div>

      {/* Working Time Card */}
      <div className="print-card rounded-2xl border border-[#dde7f3] bg-white p-4 shadow-sm shadow-sky-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0284c7]/35 hover:shadow-md sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            เวลาทำงานรวม
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe]/70 text-[#0369a1]">
            <Clock className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-lg font-bold tracking-tight text-[#0f1f38] tabular-nums sm:text-2xl">
          {formatMinutesThai(summary.totalMinutesForPay)}
        </p>
        <p className="mt-1 text-[11px] text-[#627894] tabular-nums sm:text-xs">
          {summary.totalOtHours > 0
            ? `ปกติ ${formatMinutesThai(summary.totalRegularMinutes)} · OT +${formatDecimal(summary.totalOtHours)} ชม.`
            : `${formatDecimal(summary.totalHoursForPay)} ชม. สุทธิ`}
        </p>
      </div>

      {/* Recorded Days Card */}
      <div className="print-card rounded-2xl border border-[#dde7f3] bg-white p-4 shadow-sm shadow-sky-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0284c7]/35 hover:shadow-md sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            จำนวนวันที่บันทึก
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe]/70 text-[#0369a1]">
            <CalendarDays className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-lg font-bold tracking-tight text-[#0f1f38] tabular-nums sm:text-2xl">
          {summary.distinctDaysCount.toLocaleString("th-TH")}{" "}
          <span className="text-sm font-semibold text-[#334b6b] sm:text-base">
            วัน
          </span>
        </p>
        <p className="mt-1 text-[11px] text-[#627894] tabular-nums sm:text-xs">
          {summary.recordCount > summary.distinctDaysCount
            ? `${summary.recordCount.toLocaleString("th-TH")} กะทำงาน`
            : `บันทึกแล้ว ${summary.recordCount.toLocaleString("th-TH")} รายการ`}
        </p>
      </div>

      {/* Average Hourly Rate Card */}
      <div className="print-card col-span-2 rounded-2xl border border-[#dde7f3] bg-white p-4 shadow-sm shadow-sky-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0284c7]/35 hover:shadow-md sm:col-span-1 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            อัตราค่าจ้างเฉลี่ย
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe]/70 text-[#0369a1]">
            <TrendingUp className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-xl font-bold tracking-tight text-[#0f1f38] tabular-nums sm:text-2xl">
          ฿{formatCurrency(summary.averageHourlyRate)}
        </p>
        <p className="mt-1 text-xs text-[#627894]">บาท / ชั่วโมง</p>
      </div>
    </section>
  );
}
