"use client";

import {
  ClipboardList,
  Clock,
  Coffee,
  Coins,
  Download,
  FileText,
  Moon,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react";
import {
  formatCurrency,
  formatDecimal,
  formatHoursAsThaiDuration,
  formatMinutesThai,
  formatThaiDate,
  isOvernightShift,
  normalizeTimeString,
} from "@/lib/calculations";
import { cn } from "@/lib/cn";
import type { PeriodMode, PeriodSummary, WorkRecord } from "@/types/work";

interface RecordsTableProps {
  mode: PeriodMode;
  periodLabel: string;
  records: WorkRecord[];
  summary: PeriodSummary;
  editingRecordId: string | null;
  isLoading: boolean;
  onEdit: (record: WorkRecord) => void;
  onDelete: (record: WorkRecord) => void;
  onExportCsv: () => void;
  onPrint: () => void;
  onClearPeriod: () => void;
}

export function RecordsTable({
  mode,
  periodLabel,
  records,
  summary,
  editingRecordId,
  isLoading,
  onEdit,
  onDelete,
  onExportCsv,
  onPrint,
  onClearPeriod,
}: RecordsTableProps) {
  return (
    <div className="space-y-4">
      {/* Responsive Action Toolbar */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#0c1b33] sm:text-base">
            {mode === "monthly" ? "รายการประจำเดือน" : "รายการประจำปี"}{" "}
            <span className="text-[#0369a1]">{periodLabel}</span>
          </h3>
          <p className="mt-0.5 text-xs font-medium text-[#607795] tabular-nums">
            ทั้งหมด {records.length.toLocaleString("th-TH")} รายการ
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[#d8e4f2] bg-white px-3.5 text-xs font-semibold text-[#334b6b] transition hover:border-[#0ea5e9]/45 hover:bg-[#f5f9fe] hover:text-[#0369a1] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Excel / CSV</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[#d8e4f2] bg-white px-3.5 text-xs font-semibold text-[#334b6b] transition hover:border-[#0ea5e9]/45 hover:bg-[#f5f9fe] hover:text-[#0369a1] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>พิมพ์ / PDF</span>
          </button>

          <button
            type="button"
            onClick={onClearPeriod}
            disabled={records.length === 0}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-rose-200/90 bg-rose-50/70 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/80 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:col-span-1"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>ล้างรายการทั้งหมด</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="h-24 w-full animate-pulse rounded-2xl bg-[#f3f8fd]"
            />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8e4f2] bg-[#f5f9fe] px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h4 className="mt-3.5 text-sm font-bold text-[#0c1b33]">
            ยังไม่มีบันทึกใน{periodLabel}
          </h4>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#607795]">
            กรอกวันที่และเวลาทำงานในฟอร์ม เพื่อคำนวณรายได้อัตโนมัติ
          </p>
        </div>
      ) : (
        <>
          {/* =================================================================
              MOBILE NATIVE TRANSACTION CARDS (< md) — ZERO HORIZONTAL SWIPING!
              Every field visible immediately at a glance on iPhone / Android
             ================================================================= */}
          <div className="no-print space-y-3 md:hidden">
            {records.map((record) => {
              const overnight = isOvernightShift(
                record.time_in,
                record.time_out
              );
              const isBeingEdited = editingRecordId === record.id;

              return (
                <article
                  key={record.id}
                  className={cn(
                    "rounded-2xl border bg-white p-4 shadow-xs transition",
                    isBeingEdited
                      ? "border-[#0ea5e9] bg-[#f0f9ff]/40 ring-2 ring-[#0ea5e9]/20"
                      : "border-[#d8e4f2]"
                  )}
                >
                  {/* Top Row: Date + Earnings */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0c1b33] tabular-nums">
                        {formatThaiDate(record.work_date)}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {record.break_deducted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
                            <Coffee className="h-2.5 w-2.5" />
                            -1ชั่วโมงพัก
                          </span>
                        )}
                        {overnight && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
                            <Moon className="h-2.5 w-2.5" />
                            ข้ามคืน
                          </span>
                        )}
                        {record.ot_hours > 0 && (
                          <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#0369a1] ring-1 ring-[#0ea5e9]/30 tabular-nums">
                            OT +{formatDecimal(record.ot_hours)} ชม.
                          </span>
                        )}
                        {record.extra_pay > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 ring-1 ring-teal-200/80 tabular-nums">
                            <Coins className="h-2.5 w-2.5" />
                            ค่าอื่นๆ +฿{formatDecimal(record.extra_pay)}
                          </span>
                        )}
                        {record.is_custom_rate && (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                            เรทเฉพาะวัน
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-lg font-extrabold text-[#0369a1] tabular-nums">
                        ฿{formatCurrency(record.earnings)}
                      </p>
                      <p className="text-[10px] font-medium text-[#607795]">
                        รายได้สุทธิ
                      </p>
                    </div>
                  </div>

                  {/* Clean 3-Column Metrics Strip */}
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#f5f9fe] p-2.5 text-center tabular-nums">
                    <div>
                      <p className="text-[10px] font-medium text-[#607795]">
                        เวลาปฏิบัติงาน
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#0c1b33]">
                        {normalizeTimeString(record.time_in)}–
                        {normalizeTimeString(record.time_out)}
                      </p>
                    </div>
                    <div className="border-x border-[#d8e4f2]">
                      <p className="text-[10px] font-medium text-[#607795]">
                        เวลาสุทธิ
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#0c1b33]">
                        {formatHoursAsThaiDuration(record.decimal_hours)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-[#607795]">
                        เรท/ชม.
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#0c1b33]">
                        ฿{formatDecimal(record.hourly_rate)}
                      </p>
                    </div>
                  </div>

                  {/* Optional Note */}
                  {record.note && (
                    <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#f8fbff] px-3 py-2 text-xs text-[#334b6b]">
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#607795]" />
                      <span className="break-words">{record.note}</span>
                    </div>
                  )}

                  {/* Symmetrical Touch-Friendly Actions */}
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#e8f0f8] pt-3">
                    <button
                      type="button"
                      onClick={() => onEdit(record)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#d8e4f2] bg-[#f5f9fe] text-xs font-semibold text-[#0369a1] transition hover:bg-[#e0f2fe]/70 active:scale-[0.98]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(record)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/60 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/70 active:scale-[0.98]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>ลบรายการ</span>
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Mobile Summary Footer Card */}
            <div className="rounded-2xl bg-gradient-to-r from-[#062849] via-[#0369a1] to-[#0284c7] p-4 text-white shadow-md">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-sky-200">
                    รวมทั้งหมด ({summary.distinctDaysCount} วัน ·{" "}
                    {summary.recordCount} รายการ)
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-cyan-300" />
                    {formatMinutesThai(summary.totalMinutesForPay)}
                    {summary.totalOtHours > 0 &&
                      ` (OT +${formatDecimal(summary.totalOtHours)} ชม.)`}
                  </p>
                  {summary.totalExtraPay > 0 && (
                    <p className="mt-0.5 text-[11px] font-medium text-cyan-200 tabular-nums">
                      รวมค่าอื่นๆ +฿{formatDecimal(summary.totalExtraPay)}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-medium text-sky-200">
                    ยอดรวมสุทธิ
                  </p>
                  <p className="text-xl font-extrabold text-white tabular-nums">
                    ฿{formatCurrency(summary.totalEarnings)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              IPAD, DESKTOP & A4 PRINT TABLE (md+ and print)
             ================================================================= */}
          <div className="print-table-wrapper hidden overflow-x-auto rounded-2xl border border-[#d8e4f2] md:block print:block">
            <table className="print-table w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d8e4f2] bg-[#f5f9fe] text-xs font-bold text-[#334b6b]">
                  <th className="whitespace-nowrap px-3.5 py-3.5 lg:px-4">
                    วันที่
                  </th>
                  <th className="whitespace-nowrap px-3.5 py-3.5 lg:px-4">
                    เวลาปฏิบัติงาน
                  </th>
                  <th className="whitespace-nowrap px-3.5 py-3.5 lg:px-4">
                    เวลาสุทธิ
                  </th>
                  <th className="whitespace-nowrap px-3.5 py-3.5 text-right lg:px-4">
                    เรท/ชม.
                  </th>
                  <th className="whitespace-nowrap px-3.5 py-3.5 text-right lg:px-4">
                    รายได้รวม
                  </th>
                  <th className="px-3.5 py-3.5 lg:px-4">OT / ค่าอื่นๆ / หมายเหตุ</th>
                  <th className="no-print whitespace-nowrap px-3 py-3.5 text-center">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8f0f8] bg-white">
                {records.map((record) => {
                  const overnight = isOvernightShift(
                    record.time_in,
                    record.time_out
                  );
                  const isBeingEdited = editingRecordId === record.id;

                  return (
                    <tr
                      key={record.id}
                      className={cn(
                        "transition-colors hover:bg-[#f5f9fe]/80",
                        isBeingEdited && "bg-[#e0f2fe]/35"
                      )}
                    >
                      <td className="whitespace-nowrap px-3.5 py-3 font-semibold text-[#0c1b33] tabular-nums lg:px-4">
                        {formatThaiDate(record.work_date)}
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-3 text-[#334b6b] tabular-nums lg:px-4">
                        <div className="flex items-center gap-1.5">
                          <span>
                            {normalizeTimeString(record.time_in)} –{" "}
                            {normalizeTimeString(record.time_out)}
                          </span>
                          {overnight && (
                            <span
                              title="กะข้ามเที่ยงคืน"
                              className="inline-flex items-center gap-0.5 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70"
                            >
                              <Moon className="h-2.5 w-2.5" />
                              ข้ามคืน
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-3 tabular-nums lg:px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#0c1b33]">
                            {formatHoursAsThaiDuration(record.decimal_hours)}
                          </span>
                          {record.break_deducted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
                              <Coffee className="h-2.5 w-2.5" />
                              -1ชั่วโมงพัก
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-3 text-right tabular-nums lg:px-4">
                        <span className="font-semibold text-[#334b6b]">
                          ฿{formatDecimal(record.hourly_rate)}
                        </span>
                        {record.is_custom_rate && (
                          <span className="ml-1.5 inline-block rounded-full bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                            เฉพาะวัน
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-3 text-right font-extrabold text-[#0369a1] tabular-nums lg:px-4">
                        ฿{formatCurrency(record.earnings)}
                      </td>

                      <td className="max-w-[220px] px-3.5 py-3 lg:px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {record.ot_hours > 0 && (
                            <span className="inline-flex shrink-0 items-center rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#0369a1] ring-1 ring-[#0ea5e9]/30 tabular-nums">
                              OT +{formatDecimal(record.ot_hours)} ชม.
                            </span>
                          )}
                          {record.extra_pay > 0 && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 ring-1 ring-teal-200/80 tabular-nums">
                              <Coins className="h-2.5 w-2.5" />
                              ค่าอื่นๆ +฿{formatDecimal(record.extra_pay)}
                            </span>
                          )}
                          {record.note ? (
                            <span className="truncate text-xs text-[#334b6b]">
                              {record.note}
                            </span>
                          ) : (
                            record.ot_hours <= 0 &&
                            record.extra_pay <= 0 && (
                              <span className="text-xs text-[#607795]/70">
                                -
                              </span>
                            )
                          )}
                        </div>
                      </td>

                      <td className="no-print whitespace-nowrap px-2.5 py-2 text-center">
                        <div className="inline-flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(record)}
                            aria-label={`แก้ไขรายการวันที่ ${record.work_date}`}
                            title="แก้ไขรายการ"
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#334b6b] transition hover:bg-[#e0f2fe]/70 hover:text-[#0369a1]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(record)}
                            aria-label={`ลบรายการวันที่ ${record.work_date}`}
                            title="ลบรายการ"
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#607795] transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#d8e4f2] bg-[#f5f9fe] font-bold text-[#0c1b33]">
                  <td colSpan={2} className="px-3.5 py-3.5 text-xs lg:px-4">
                    รวมทั้งหมด ({summary.distinctDaysCount} วัน ·{" "}
                    {summary.recordCount} รายการ)
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3.5 text-xs tabular-nums lg:px-4">
                    {formatMinutesThai(summary.totalMinutesForPay)}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3.5 text-right text-xs text-[#607795] tabular-nums lg:px-4">
                    เฉลี่ย ฿{formatDecimal(summary.averageHourlyRate)}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3.5 text-right text-sm font-extrabold text-[#0369a1] tabular-nums lg:px-4">
                    ฿{formatCurrency(summary.totalEarnings)}
                  </td>
                  <td className="px-3.5 py-3.5 text-xs text-[#607795] tabular-nums lg:px-4">
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                      {summary.totalOtHours > 0 && (
                        <span>OT +{formatDecimal(summary.totalOtHours)} ชม.</span>
                      )}
                      {summary.totalExtraPay > 0 && (
                        <span className="text-teal-700">
                          ค่าอื่นๆ +฿{formatDecimal(summary.totalExtraPay)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="no-print px-3 py-3.5" />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
