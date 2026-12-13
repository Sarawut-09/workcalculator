"use client";

import {
  Award,
  BarChart3,
  BookOpen,
  Clock,
  Coffee,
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
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-32 animate-pulse rounded-xl bg-[#f3f7fc]" />
          <div className="h-32 animate-pulse rounded-xl bg-[#f3f7fc]" />
        </div>
        <div className="h-44 animate-pulse rounded-xl bg-[#f3f7fc]" />
      </div>
    );
  }

  const maxDailyEarnings =
    analytics.highestDailyEarnings > 0 ? analytics.highestDailyEarnings : 1;

  // Show up to 10 highest or recent days cleanly in the chart
  const chartDays =
    analytics.dailyBreakdown.length <= 12
      ? analytics.dailyBreakdown
      : [...analytics.dailyBreakdown]
          .sort((a, b) => b.earnings - a.earnings)
          .slice(0, 10);

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-bold text-[#0f1f38]">
          สถิติและการวิเคราะห์เชิงลึก{" "}
          <span className="text-[#0369a1]">({periodLabel})</span>
        </h3>
        <p className="mt-0.5 text-xs text-[#627894]">
          สรุปตัวชี้วัดสำคัญจากการบันทึกการทำงาน
          {mode === "monthly" ? "ประจำเดือนที่เลือก" : "ประจำปีที่เลือก"}
        </p>
      </div>

      {/* Primary KPI Highlights */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#dde7f3] bg-[#f7fafd] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#627894]">
              รายได้รายวันสูงสุด
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
              <Award className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0369a1] tabular-nums">
            ฿{formatCurrency(analytics.highestDailyEarnings)}
          </p>
          <p className="mt-1 text-xs text-[#334b6b]">
            {analytics.highestDailyEarningsDate
              ? `เมื่อวันที่ ${formatThaiDateLong(analytics.highestDailyEarningsDate)}`
              : "ยังไม่มีข้อมูลในช่วงเวลานี้"}
          </p>
        </div>

        <div className="rounded-xl border border-[#dde7f3] bg-[#f7fafd] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#627894]">
              ชั่วโมงทำงานเฉลี่ยต่อวัน
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0284c7]">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0f1f38] tabular-nums">
            {formatMinutesThai(analytics.averageMinutesPerDay)}
          </p>
          <p className="mt-1 text-xs text-[#334b6b] tabular-nums">
            เฉลี่ย {formatDecimal(analytics.averageHoursPerDay)} ชม./วัน (จาก{" "}
            {analytics.distinctDaysCount.toLocaleString("th-TH")} วันทำงาน)
          </p>
        </div>
      </div>

      {/* Secondary Operational Breakdown */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#dde7f3] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#627894]">
            <TrendingUp className="h-4 w-4 text-[#0284c7]" />
            <span>รายได้เฉลี่ยต่อวัน</span>
          </div>
          <p className="mt-2 text-lg font-bold text-[#0f1f38] tabular-nums">
            ฿{formatCurrency(analytics.averageEarningsPerDay)}
          </p>
        </div>

        <div className="rounded-xl border border-[#dde7f3] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#627894]">
            <Sparkles className="h-4 w-4 text-[#0284c7]" />
            <span>OT พิเศษสะสม</span>
          </div>
          <p className="mt-2 text-lg font-bold text-[#0f1f38] tabular-nums">
            {formatDecimal(analytics.totalOtHours)} ชม.
          </p>
          <p className="mt-0.5 text-[11px] text-[#627894] tabular-nums">
            คิดเป็น ฿{formatCurrency(analytics.totalOtEarnings)}
          </p>
        </div>

        <div className="rounded-xl border border-[#dde7f3] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#627894]">
            <Coffee className="h-4 w-4 text-amber-600" />
            <span>รายการหักพัก / กะข้ามคืน</span>
          </div>
          <div className="mt-2 flex items-baseline gap-3 tabular-nums">
            <span className="text-lg font-bold text-[#0f1f38]">
              {analytics.breakDeductedCount}
              <span className="ml-1 text-xs font-normal text-[#627894]">
                ครั้งพัก
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700">
              <Moon className="h-3.5 w-3.5" />
              {analytics.overnightShiftCount} กะดึก
            </span>
          </div>
        </div>
      </div>

      {/* Daily Earnings Visual Breakdown */}
      {chartDays.length > 0 && (
        <div className="rounded-xl border border-[#dde7f3] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#0369a1]" />
              <h4 className="text-xs font-bold text-[#0f1f38]">
                {analytics.dailyBreakdown.length <= 12
                  ? "เปรียบเทียบรายได้รายวัน"
                  : "10 อันดับวันที่ทำรายได้สูงสุด"}
              </h4>
            </div>
            <span className="text-[11px] text-[#627894]">หน่วย: บาท</span>
          </div>

          <div className="mt-4 space-y-2.5">
            {chartDays.map((day) => {
              const widthPercent = Math.max(
                4,
                Math.round((day.earnings / maxDailyEarnings) * 100)
              );
              const isPeak = day.date === analytics.highestDailyEarningsDate;
              return (
                <div key={day.date} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="font-medium text-[#334b6b]">
                      {formatThaiDate(day.date)}
                    </span>
                    <span className="font-semibold text-[#0f1f38]">
                      ฿{formatCurrency(day.earnings)}{" "}
                      <span className="font-normal text-[#627894]">
                        ({formatDecimal(day.hours)} ชม.)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f3f7fc]">
                    <div
                      className={
                        isPeak
                          ? "h-full rounded-full bg-[#0369a1] transition-all duration-300"
                          : "h-full rounded-full bg-[#0284c7]/75 transition-all duration-300"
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

      {/* Calculation Formula & Break Deduction Explanation */}
      <div className="rounded-xl border border-[#dde7f3] bg-[#f7fafd] p-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-white">
            <BookOpen className="h-4 w-4" />
          </div>
          <h4 className="text-sm font-bold text-[#0f1f38]">
            สูตรการคำนวณและเงื่อนไขการหักเวลาพัก
          </h4>
        </div>

        <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#334b6b]">
          <div className="rounded-lg border border-[#dde7f3] bg-white p-3.5">
            <p className="font-semibold text-[#0f1f38]">
              1. การคำนวณระยะเวลาปฏิบัติงานจริง (ระดับนาที)
            </p>
            <p className="mt-1">
              ระบบคำนวณระยะห่างระหว่างเวลาเข้าและเวลาเลิกงานเป็นนาทีจริงโดยไม่ปัดเศษ
              หากเวลาเลิกงานน้อยกว่าเวลาเข้างาน (เช่น เข้า{" "}
              <span className="font-semibold tabular-nums">22:00</span> เลิก{" "}
              <span className="font-semibold tabular-nums">06:30</span>)
              ระบบจะบวก{" "}
              <span className="font-semibold tabular-nums">1,440 นาที</span>{" "}
              (24 ชั่วโมง) เพื่อรองรับกะข้ามเที่ยงคืนโดยอัตโนมัติ
            </p>
          </div>

          <div className="rounded-lg border border-[#dde7f3] bg-white p-3.5">
            <p className="font-semibold text-[#0f1f38]">
              2. เงื่อนไขหักเวลาพักอัตโนมัติ 1 ชั่วโมง (พักเที่ยง)
            </p>
            <p className="mt-1">
              เมื่อเปิดสวิตช์{" "}
              <span className="font-semibold text-[#0369a1]">
                หักเวลารายวันอัตโนมัติ (พักเที่ยง)
              </span>{" "}
              และระยะเวลาปฏิบัติงานรวมตั้งแต่{" "}
              <span className="font-semibold tabular-nums">
                5 ชั่วโมง (300 นาที)
              </span>{" "}
              ขึ้นไป ระบบจะหักเวลาพักออก{" "}
              <span className="font-semibold tabular-nums">
                1 ชั่วโมง (60 นาที)
              </span>{" "}
              โดยอัตโนมัติ หากทำงานน้อยกว่า 5 ชั่วโมงจะไม่ถูกหักเวลาพัก
            </p>
          </div>

          <div className="rounded-lg border border-[#0284c7]/25 bg-[#e0f2fe]/35 p-3.5">
            <p className="font-semibold text-[#0369a1]">
              3. สูตรคำนวณชั่วโมงสุทธิและรายได้รวม
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#0f1f38]">
              <li>
                ชั่วโมงทำงานสุทธิ ={" "}
                <span className="font-semibold">นาทีทำงานสุทธิ ÷ 60</span>{" "}
                (คงความละเอียดทศนิยม ไม่ตัดเศษนาที)
              </li>
              <li>
                รายได้รวมประจำวัน ={" "}
                <span className="font-semibold text-[#0369a1]">
                  (ชั่วโมงทำงานสุทธิ + ชั่วโมง OT พิเศษ) × อัตราค่าจ้างของวันนั้น
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
