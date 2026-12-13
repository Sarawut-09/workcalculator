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
          <h3 className="text-sm font-bold text-[#0c1b33] sm:text-base">
            ประวัติการทำงานย้อนหลัง
          </h3>
          <p className="mt-0.5 text-xs text-[#607795]">
            แตะดูรายละเอียดเพื่อสลับไปดูข้อมูลรอบนั้นทันที
          </p>
        </div>

        <div
          className="grid grid-cols-2 rounded-2xl border border-[#d8e4f2] bg-[#f3f8fd] p-1 sm:w-auto"
          role="tablist"
          aria-label="รูปแบบประวัติย้อนหลัง"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "monthly"}
            onClick={() => setViewMode("monthly")}
            className={cn(
              "min-h-[44px] rounded-xl px-4 text-xs font-semibold transition-all",
              viewMode === "monthly"
                ? "bg-gradient-to-r from-[#062849] to-[#0369a1] text-white shadow-xs"
                : "text-[#334b6b] hover:text-[#0c1b33]"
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
              "min-h-[44px] rounded-xl px-4 text-xs font-semibold transition-all",
              viewMode === "yearly"
                ? "bg-gradient-to-r from-[#062849] to-[#0369a1] text-white shadow-xs"
                : "text-[#334b6b] hover:text-[#0c1b33]"
            )}
          >
            แบบรายปี
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="h-24 w-full animate-pulse rounded-2xl bg-[#f3f8fd]"
            />
          ))}
        </div>
      ) : !hasData ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8e4f2] bg-[#f5f9fe] px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
            <History className="h-6 w-6" />
          </div>
          <h4 className="mt-3.5 text-sm font-bold text-[#0c1b33]">
            ยังไม่มีประวัติย้อนหลัง
          </h4>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#607795]">
            เมื่อบันทึกวันทำงาน ระบบจะสรุปรายเดือนและรายปีให้อัตโนมัติ
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Native History Cards (< md) — ZERO horizontal scroll! */}
          <div className="space-y-3 md:hidden">
            {viewMode === "monthly"
              ? monthlyHistory.map((item) => (
                  <article
                    key={item.key}
                    className="rounded-2xl border border-[#d8e4f2] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0c1b33]">
                          {item.label}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#607795] tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5 text-[#0284c7]" />
                            {item.distinctDaysCount} วัน
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#0284c7]" />
                            {formatMinutesThai(item.totalMinutesForPay)}
                          </span>
                        </div>
                      </div>
                      <p className="text-lg font-extrabold text-[#0369a1] tabular-nums">
                        ฿{formatCurrency(item.totalEarnings)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectPeriod("monthly", item.year, item.month)
                      }
                      className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] text-xs font-bold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white active:scale-[0.98]"
                    >
                      <span>ดูรายละเอียดเดือนนี้</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </article>
                ))
              : yearlyHistory.map((item) => (
                  <article
                    key={item.key}
                    className="rounded-2xl border border-[#d8e4f2] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0c1b33] tabular-nums">
                          {item.label}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-[#607795] tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5 text-[#0284c7]" />
                            {item.distinctDaysCount} วัน ({item.activeMonthsCount}{" "}
                            เดือน)
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#0284c7]" />
                            {formatMinutesThai(item.totalMinutesForPay)}
                          </span>
                        </div>
                      </div>
                      <p className="text-lg font-extrabold text-[#0369a1] tabular-nums">
                        ฿{formatCurrency(item.totalEarnings)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPeriod("yearly", item.year)}
                      className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] text-xs font-bold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white active:scale-[0.98]"
                    >
                      <span>ดูรายละเอียดปีนี้</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </article>
                ))}
          </div>

          {/* iPad & Desktop Full Table (md+) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#d8e4f2] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d8e4f2] bg-[#f5f9fe] text-xs font-bold text-[#334b6b]">
                  <th className="whitespace-nowrap px-4 py-3.5">
                    {viewMode === "monthly" ? "เดือน / ปี (พ.ศ.)" : "ปี พ.ศ."}
                  </th>
                  <th className="whitespace-nowrap px-4 py-3.5">วันทำงาน</th>
                  <th className="whitespace-nowrap px-4 py-3.5">เวลาทำงานรวม</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">
                    รายได้รวม
                  </th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">
                    รายละเอียด
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8f0f8] bg-white">
                {viewMode === "monthly"
                  ? monthlyHistory.map((item) => (
                      <tr
                        key={item.key}
                        className="transition-colors hover:bg-[#f5f9fe]/80"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#0c1b33]">
                          {item.label}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {item.distinctDaysCount.toLocaleString("th-TH")} วัน
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {formatMinutesThai(item.totalMinutesForPay)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-extrabold text-[#0369a1] tabular-nums">
                          ฿{formatCurrency(item.totalEarnings)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectPeriod("monthly", item.year, item.month)
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] px-3.5 text-xs font-bold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white"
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
                        className="transition-colors hover:bg-[#f5f9fe]/80"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#0c1b33] tabular-nums">
                          {item.label}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {item.distinctDaysCount.toLocaleString("th-TH")} วัน
                          <span className="ml-1.5 rounded-full bg-[#e0f2fe] px-2 py-0.5 text-xs font-semibold text-[#0369a1]">
                            {item.activeMonthsCount} เดือน
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#334b6b] tabular-nums">
                          {formatMinutesThai(item.totalMinutesForPay)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-extrabold text-[#0369a1] tabular-nums">
                          ฿{formatCurrency(item.totalEarnings)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectPeriod("yearly", item.year)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#0369a1]/25 bg-[#f0f9ff] px-3.5 text-xs font-bold text-[#0369a1] transition hover:bg-[#0369a1] hover:text-white"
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
