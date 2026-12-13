"use client";

import {
  Award,
  BarChart3,
  BookOpen,
  Clock,
  Coffee,
  Coins,
  Moon,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  formatCurrency,
  formatDecimal,
  formatMinutesThai,
  formatThaiDate,
  formatThaiDateLong,
} from "@/lib/calculations";
import type { AnalyticsMetrics, PeriodMode } from "@/types/work";

interface AnalyticsTabProps {
  mode: PeriodMode;
  periodLabel: string;
  analytics: AnalyticsMetrics;
  isLoading: boolean;
}

export function AnalyticsTab({
  mode,
  periodLabel,
  analytics,
  isLoading,
}: AnalyticsTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="h-32 animate-pulse rounded-2xl bg-[#f3f8fd]" />
          <div className="h-32 animate-pulse rounded-2xl bg-[#f3f8fd]" />
        </div>
        <div className="h-44 animate-pulse rounded-2xl bg-[#f3f8fd]" />
      </div>
    );
  }

  const maxDailyEarnings =
    analytics.highestDailyEarnings > 0 ? analytics.highestDailyEarnings : 1;

  const chartDays =
    analytics.dailyBreakdown.length <= 12
      ? analytics.dailyBreakdown
      : [...analytics.dailyBreakdown]
          .sort((a, b) => b.earnings - a.earnings)
          .slice(0, 10);

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-bold text-[#0c1b33] sm:text-base">
          สถิติและการวิเคราะห์{" "}
          <span className="text-[#0369a1]">({periodLabel})</span>
        </h3>
        <p className="mt-0.5 text-xs text-[#607795]">
          ภาพรวมตัวชี้วัด{mode === "monthly" ? "ประจำเดือน" : "ประจำปี"}
        </p>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#0ea5e9]/25 bg-gradient-to-br from-[#f0f9ff] to-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#607795]">
              รายได้รายวันสูงสุด
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
              <Award className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#0369a1] tabular-nums">
            ฿{formatCurrency(analytics.highestDailyEarnings)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#334b6b]">
            {analytics.highestDailyEarningsDate
              ? formatThaiDateLong(analytics.highestDailyEarningsDate)
              : "ยังไม่มีข้อมูลในช่วงเวลานี้"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d8e4f2] bg-[#f8fbff] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#607795]">
              ชั่วโมงทำงานเฉลี่ยต่อวัน
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#0c1b33] tabular-nums">
            {formatMinutesThai(analytics.averageMinutesPerDay)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#607795] tabular-nums">
            {formatDecimal(analytics.averageHoursPerDay)} ชม./วัน ·{" "}
            {analytics.distinctDaysCount.toLocaleString("th-TH")} วันทำงาน
          </p>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#d8e4f2] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#607795]">
            <TrendingUp className="h-4 w-4 text-[#0284c7]" />
            <span>รายได้เฉลี่ย/วัน</span>
          </div>
          <p className="mt-2 text-lg font-extrabold text-[#0c1b33] tabular-nums">
            ฿{formatCurrency(analytics.averageEarningsPerDay)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d8e4f2] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#607795]">
            <Sparkles className="h-4 w-4 text-[#0284c7]" />
            <span>OT พิเศษสะสม</span>
          </div>
          <p className="mt-2 text-lg font-extrabold text-[#0c1b33] tabular-nums">
            {formatDecimal(analytics.totalOtHours)} ชม.
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#607795] tabular-nums">
            ฿{formatCurrency(analytics.totalOtEarnings)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d8e4f2] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#607795]">
            <Coins className="h-4 w-4 text-teal-600" />
            <span>ค่าอื่นๆ สะสม</span>
          </div>
          <p className="mt-2 text-lg font-extrabold text-[#0c1b33] tabular-nums">
            ฿{formatCurrency(analytics.totalExtraPay)}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#607795] tabular-nums">
            {analytics.extraPayCount.toLocaleString("th-TH")} รายการ
          </p>
        </div>

        <div className="rounded-2xl border border-[#d8e4f2] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#607795]">
            <Coffee className="h-4 w-4 text-amber-600" />
            <span>หักพัก / กะดึก</span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular-nums">
            <span className="text-lg font-extrabold text-[#0c1b33]">
              {analytics.breakDeductedCount}
              <span className="ml-1 text-xs font-medium text-[#607795]">
                ครั้งพัก
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
              <Moon className="h-3.5 w-3.5" />
              {analytics.overnightShiftCount} กะดึก
            </span>
          </div>
        </div>
      </div>

      {/* Daily Earnings Visual Bar Chart */}
      {chartDays.length > 0 && (
        <div className="rounded-2xl border border-[#d8e4f2] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#0369a1]" />
              <h4 className="text-xs font-bold text-[#0c1b33]">
                {analytics.dailyBreakdown.length <= 12
                  ? "รายได้รายวัน"
                  : "10 อันดับวันที่รายได้สูงสุด"}
              </h4>
            </div>
            <span className="text-[11px] font-medium text-[#607795]">บาท</span>
          </div>

          <div className="mt-4 space-y-3">
            {chartDays.map((day) => {
              const widthPercent = Math.max(
                5,
                Math.round((day.earnings / maxDailyEarnings) * 100)
              );
              const isPeak = day.date === analytics.highestDailyEarningsDate;
              return (
                <div key={day.date} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="font-semibold text-[#334b6b]">
                      {formatThaiDate(day.date)}
                    </span>
                    <span className="font-bold text-[#0c1b33]">
                      ฿{formatCurrency(day.earnings)}{" "}
                      <span className="font-normal text-[#607795]">
                        ({formatDecimal(day.hours)} ชม.)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eef4fb]">
                    <div
                      className={
                        isPeak
                          ? "h-full rounded-full bg-gradient-to-r from-[#062849] via-[#0369a1] to-[#0ea5e9] transition-all duration-500"
                          : "h-full rounded-full bg-gradient-to-r from-[#0284c7]/80 to-[#38bdf8] transition-all duration-500"
                      }
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Concise Formula Reference */}
      <div className="rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] p-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#062849] to-[#0369a1] text-white">
            <BookOpen className="h-4 w-4" />
          </div>
          <h4 className="text-sm font-bold text-[#0c1b33]">
            สูตรการคำนวณและเงื่อนไขหักพัก
          </h4>
        </div>

        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-3 text-xs leading-relaxed text-[#334b6b]">
          <div className="rounded-xl border border-[#d8e4f2] bg-white p-3.5">
            <p className="font-bold text-[#0c1b33]">คำนวณระดับนาที</p>
            <p className="mt-1 text-[#607795]">
              คิดระยะเวลาจริงไม่ตัดเศษนาที กะข้ามเที่ยงคืนบวก 1,440 นาทีอัตโนมัติ
            </p>
          </div>
          <div className="rounded-xl border border-[#d8e4f2] bg-white p-3.5">
            <p className="font-bold text-[#0c1b33]">หักพัก 1 ชม. อัตโนมัติ</p>
            <p className="mt-1 text-[#607795]">
              เมื่อเปิดใช้งานและทำงานตั้งแต่ 5 ชม. (300 นาที) ขึ้นไป หักออก 60 นาที
            </p>
          </div>
          <div className="rounded-xl border border-[#0ea5e9]/30 bg-[#f0f9ff] p-3.5">
            <p className="font-bold text-[#0369a1]">สูตรรายได้รวม</p>
            <p className="mt-1 font-semibold text-[#0c1b33]">
              (ชั่วโมงสุทธิ + OT) × เรท + ค่าอื่นๆ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
