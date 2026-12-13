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
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 animate-pulse rounded bg-[#dde7f3]/70" />
              <div className="h-9 w-9 animate-pulse rounded-xl bg-[#f3f7fc]" />
            </div>
            <div className="mt-4 h-8 w-36 animate-pulse rounded-lg bg-[#dde7f3]/70" />
            <div className="mt-2 h-3.5 w-24 animate-pulse rounded bg-[#f3f7fc]" />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="print-summary-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* Card 1: Total Earnings */}
      <div className="print-card relative overflow-hidden rounded-2xl border border-[#0369a1]/20 bg-white p-5 shadow-xs">
        <div
          aria-hidden="true"
          className="no-print absolute inset-x-0 top-0 h-1 bg-[#0369a1]"
        />
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            {mode === "monthly" ? "รายได้รวมเดือนนี้" : "รายได้รวมปีนี้"}
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
            <Wallet className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-[#0369a1] tabular-nums">
          ฿{formatCurrency(summary.totalEarnings)}
        </p>
        <p className="mt-1 text-xs text-[#627894]">
          บาท (รวมค่าทำงานปกติและ OT)
        </p>
      </div>

      {/* Card 2: Total Working Time */}
      <div className="print-card rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            เวลาทำงานรวมทั้งหมด
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f7fc] text-[#0284c7]">
            <Clock className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-[#0f1f38] tabular-nums">
          {formatMinutesThai(summary.totalMinutesForPay)}
        </p>
        <p className="mt-1 text-xs text-[#627894] tabular-nums">
          {summary.totalOtHours > 0
            ? `ปกติ ${formatMinutesThai(summary.totalRegularMinutes)} · OT +${formatDecimal(summary.totalOtHours)} ชม.`
            : `คิดเป็น ${formatDecimal(summary.totalHoursForPay)} ชั่วโมงสุทธิ`}
        </p>
      </div>

      {/* Card 3: Recorded Days */}
      <div className="print-card rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            จำนวนวันที่บันทึก
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f7fc] text-[#0284c7]">
            <CalendarDays className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-[#0f1f38] tabular-nums">
          {summary.distinctDaysCount.toLocaleString("th-TH")}{" "}
          <span className="text-base font-semibold text-[#334b6b]">วัน</span>
        </p>
        <p className="mt-1 text-xs text-[#627894] tabular-nums">
          {summary.recordCount > summary.distinctDaysCount
            ? `จากทั้งหมด ${summary.recordCount.toLocaleString("th-TH")} รายการกะทำงาน`
            : `บันทึกแล้ว ${summary.recordCount.toLocaleString("th-TH")} รายการ`}
        </p>
      </div>

      {/* Card 4: Average Hourly Rate */}
      <div className="print-card rounded-2xl border border-[#dde7f3] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#627894]">
            อัตราค่าจ้างเฉลี่ย
          </p>
          <div className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f7fc] text-[#0284c7]">
            <TrendingUp className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-[#0f1f38] tabular-nums">
          {formatCurrency(summary.averageHourlyRate)}
        </p>
        <p className="mt-1 text-xs text-[#627894]">บาท / ชั่วโมง</p>
      </div>
    </section>
  );
}
