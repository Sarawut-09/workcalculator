"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarDays, Clock, History } from "lucide-react";
import { formatCurrency, formatMinutesThai } from "@/lib/calculations";
import { cn } from "@/lib/cn";
import type {
  MonthlyHistoryItem,
  PeriodMode,
  YearlyHistoryItem,
} from "@/types/work";

interface HistoryTableProps {
  monthlyHistory: MonthlyHistoryItem[];
  yearlyHistory: YearlyHistoryItem[];
  isLoading: boolean;
  onSelectPeriod: (mode: PeriodMode, year: number, month?: number) => void;
}

export function HistoryTable({
  monthlyHistory,
  yearlyHistory,
  isLoading,
  onSelectPeriod,
}: HistoryTableProps) {
  const [viewMode, setViewMode] = useState<PeriodMode>("monthly");

  const hasData =
    viewMode === "monthly"
      ? monthlyHistory.length > 0
      : yearlyHistory.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#0f1f38]">
            สรุปประวัติการทำงานย้อนหลัง
          </h3>
          <p className="mt-0.5 text-xs text-[#627894]">
            เลือกดูภาพรวมแยกตามเดือนหรือปี และกดดูรายละเอียดเพื่อเปิดรายการทันที
          </p>
        </div>

        <div
          className="grid grid-cols-2 rounded-xl border border-[#dde7f3] bg-[#f7fafd] p-1 sm:w-auto"
          role="tablist"
          aria-label="รูปแบบประวัติย้อนหลัง"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "monthly"}
            onClick={() => setViewMode("monthly")}
            className={cn(
              "min-h-[44px] rounded-lg px-4 text-xs font-semibold transition",
              viewMode === "monthly"
                ? "bg-[#0369a1] text-white shadow-xs"
                : "text-[#334b6b] hover:text-[#0f1f38]"
            )}
          >
            แบบรายเดือน
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "yearly"}
            onClick={() => setViewMode("yearly")}
            className={cn(
              "min-h-[44px] rounded-lg px-4 text-xs font-semibold transition",
              viewMode === "yearly"
                ? "bg-[#0369a1] text-white shadow-xs"
                : "text-[#334b6b] hover:text-[#0f1f38]"
            )}
          >
            แบบรายปี
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2.5 rounded-xl border border-[#dde7f3] p-4">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-14 w-full animate-pulse rounded-xl bg-[#f3f7fc]"
            />
          ))}
        </div>
      ) : !hasData ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#dde7f3] bg-[#f7fafd] px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
            <History className="h-6 w-6" />
          </div>
          <h4 className="mt-4 text-sm font-bold text-[#0f1f38]">
            ยังไม่มีประวัติการทำงานย้อนหลัง
          </h4>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#627894]">
            เมื่อคุณเริ่มบันทึกข้อมูลวันทำงาน
            ระบบจะจัดกลุ่มสรุปยอดรายเดือนและรายปีให้โดยอัตโนมัติ
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card List (Zero Horizontal Swipe) */}
          <div className="space-y-3 md:hidden">
            {viewMode === "monthly"
              ? monthlyHistory.map((item) => (
                  <article
                    key={item.key}
                    className="rounded-2xl border border-[#dde7f3] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#0f1f38]">
                        {item.label}
                      </p>
                      <p className="text-base font-extrabold text-[#0369a1] tabular-nums">
                        ฿{formatCurrency(item.totalEarnings)}
                      </p>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[#334b6b] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-[#0284c7]" />
                        {item.distinctDaysCount.toLocaleString("th-TH")} วัน
                        {item.recordCount > item.distinctDaysCount
                          ? ` (${item.recordCount} กะ)`
                          : ""}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#0284c7]" />
                        {formatMinutesThai(item.totalMinutesForPay)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectPeriod("monthly", item.year, item.month)
                      }
                      className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] px-3.5 text-xs font-semibold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white"
                    >
                      <span>ดูรายละเอียด</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </article>
                ))
              : yearlyHistory.map((item) => (
                  <article
                    key={item.key}
                    className="rounded-2xl border border-[#dde7f3] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0f1f38] tabular-nums">
                          {item.label}
                        </p>
                        <span className="mt-1 inline-block rounded-md bg-[#f3f7fc] px-2 py-0.5 text-[11px] font-medium text-[#0284c7]">
                          {item.activeMonthsCount} เดือนที่ทำงาน
                        </span>
                      </div>
                      <p className="text-base font-extrabold text-[#0369a1] tabular-nums">
                        ฿{formatCurrency(item.totalEarnings)}
                      </p>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[#334b6b] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-[#0284c7]" />
                        {item.distinctDaysCount.toLocaleString("th-TH")} วัน
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#0284c7]" />
                        {formatMinutesThai(item.totalMinutesForPay)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPeriod("yearly", item.year)}
                      className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] px-3.5 text-xs font-semibold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white"
                    >
                      <span>ดูรายละเอียด</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </article>
                ))}
          </div>

          {/* Tablet & Desktop Table */}
          <div className="hidden overflow-x-auto rounded-xl border border-[#dde7f3] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#dde7f3] bg-[#f7fafd] text-xs font-semibold text-[#334b6b]">
                  <th className="whitespace-nowrap px-4 py-3">
                    {viewMode === "monthly" ? "เดือน / ปี (พ.ศ.)" : "ปี พ.ศ."}
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">จำนวนวันทำงาน</th>
                  <th className="whitespace-nowrap px-4 py-3">เวลาทำงานรวม</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    รายได้รวม
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    รายละเอียด
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dde7f3]/80 bg-white">
                {viewMode === "monthly"
                  ? monthlyHistory.map((item) => (
                      <tr
                        key={item.key}
                        className="transition-colors hover:bg-[#f7fafd]"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#0f1f38]">
                          {item.label}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {item.distinctDaysCount.toLocaleString("th-TH")} วัน
                          {item.recordCount > item.distinctDaysCount && (
                            <span className="ml-1.5 text-xs text-[#627894]">
                              ({item.recordCount} รายการ)
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {formatMinutesThai(item.totalMinutesForPay)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold text-[#0369a1] tabular-nums">
                          ฿{formatCurrency(item.totalEarnings)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectPeriod("monthly", item.year, item.month)
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] px-3.5 text-xs font-semibold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white"
                          >
                            <span>ดูรายละเอียด</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  : yearlyHistory.map((item) => (
                      <tr
                        key={item.key}
                        className="transition-colors hover:bg-[#f7fafd]"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#0f1f38] tabular-nums">
                          {item.label}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {item.distinctDaysCount.toLocaleString("th-TH")} วัน
                          <span className="ml-1.5 rounded-md bg-[#f3f7fc] px-2 py-0.5 text-xs font-medium text-[#0284c7]">
                            {item.activeMonthsCount} เดือน
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {formatMinutesThai(item.totalMinutesForPay)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold text-[#0369a1] tabular-nums">
                          ฿{formatCurrency(item.totalEarnings)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectPeriod("yearly", item.year)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] px-3.5 text-xs font-semibold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white"
                          >
                            <span>ดูรายละเอียด</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
