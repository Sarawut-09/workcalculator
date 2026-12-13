"use client";

import {
  ClipboardList,
  Clock,
  Coffee,
  Download,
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
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#0f1f38]">
            รายการบันทึก{mode === "monthly" ? "ประจำเดือน" : "ประจำปี"}{" "}
            <span className="text-[#0369a1]">{periodLabel}</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#627894] tabular-nums">
            ทั้งหมด {records.length.toLocaleString("th-TH")} รายการ
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-3.5 text-xs font-semibold text-[#334b6b] transition hover:border-[#0284c7]/40 hover:bg-[#f7fafd] hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>ส่งออก Excel</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-3.5 text-xs font-semibold text-[#334b6b] transition hover:border-[#0284c7]/40 hover:bg-[#f7fafd] hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>พิมพ์ PDF</span>
          </button>

          <button
            type="button"
            onClick={onClearPeriod}
            disabled={records.length === 0}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/80 disabled:cursor-not-allowed disabled:opacity-45 sm:col-span-1"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>ล้างรายการทั้งหมด</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2.5 rounded-xl border border-[#dde7f3] p-4">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-14 w-full animate-pulse rounded-xl bg-[#f3f7fc]"
            />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#dde7f3] bg-[#f7fafd] px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h4 className="mt-4 text-sm font-bold text-[#0f1f38]">
            ยังไม่มีบันทึกการทำงานใน{periodLabel}
          </h4>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#627894]">
            เริ่มต้นกรอกวันที่และเวลาเข้า-ออกงานจากฟอร์ม
            ระบบจะคำนวณชั่วโมงทำงานสุทธิและรายได้ให้อัตโนมัติทันที
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card List (Zero Horizontal Swipe) */}
          <div className="space-y-3 md:hidden print:hidden">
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
                    "rounded-2xl border p-4 shadow-xs transition",
                    isBeingEdited
                      ? "border-[#0284c7] bg-[#f0f9ff]/60 ring-2 ring-[#0284c7]/15"
                      : "border-[#dde7f3] bg-white"
                  )}
                >
                  {/* Top Row: Date + Earnings */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f1f38] tabular-nums">
                        {formatThaiDate(record.work_date)}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#334b6b] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0284c7]" />
                          {normalizeTimeString(record.time_in)} -{" "}
                          {normalizeTimeString(record.time_out)}
                        </span>
                        {overnight && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                            <Moon className="h-2.5 w-2.5" />
                            ข้ามคืน
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <p className="text-base font-extrabold text-[#0369a1]">
                        ฿{formatCurrency(record.earnings)}
                      </p>
                      <p className="text-[11px] text-[#627894]">
                        ฿{formatDecimal(record.hourly_rate)}/ชม.
                        {record.is_custom_rate ? " (เฉพาะวัน)" : ""}
                      </p>
                    </div>
                  </div>

                  {/* Middle Badges: Net Duration, Break, OT */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 tabular-nums">
                    <span className="inline-flex items-center rounded-lg bg-[#f3f7fc] px-2.5 py-1 text-xs font-semibold text-[#0f1f38]">
                      สุทธิ {formatHoursAsThaiDuration(record.decimal_hours)}
                    </span>
                    {record.break_deducted && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200/80">
                        <Coffee className="h-3 w-3" />
                        -1ชั่วโมงพัก
                      </span>
                    )}
                    {record.ot_hours > 0 && (
                      <span className="inline-flex items-center rounded-lg bg-sky-50 px-2 py-1 text-[11px] font-semibold text-[#0369a1] ring-1 ring-[#0284c7]/25">
                        OT +{formatDecimal(record.ot_hours)} ชม.
                      </span>
                    )}
                  </div>

                  {/* Bottom Row: Note + Actions */}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#dde7f3]/70 pt-2.5">
                    <p className="min-w-0 truncate text-xs text-[#627894]">
                      {record.note ? record.note : "ไม่มีบันทึกช่วยจำ"}
                    </p>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(record)}
                        aria-label={`แก้ไขรายการวันที่ ${record.work_date}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#dde7f3] bg-[#f7fafd] px-3 text-xs font-semibold text-[#334b6b] transition hover:border-[#0284c7]/40 hover:text-[#0369a1]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>แก้ไข</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(record)}
                        aria-label={`ลบรายการวันที่ ${record.work_date}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/70 text-rose-600 transition hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Mobile Summary Footer Card */}
            <div className="rounded-2xl border border-[#0369a1]/20 bg-[#f0f9ff]/70 p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-[#334b6b] tabular-nums">
                <span className="font-semibold">
                  รวมทั้งหมด ({summary.distinctDaysCount} วัน ·{" "}
                  {summary.recordCount} รายการ)
                </span>
                <span className="font-bold text-[#0f1f38]">
                  {formatMinutesThai(summary.totalMinutesForPay)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 tabular-nums">
                <span className="text-xs text-[#627894]">
                  เฉลี่ย ฿{formatDecimal(summary.averageHourlyRate)}/ชม.
                </span>
                <span className="text-base font-extrabold text-[#0369a1]">
                  ฿{formatCurrency(summary.totalEarnings)}
                </span>
              </div>
            </div>
          </div>

          {/* Tablet & Desktop Table (Also used for A4 Print) */}
          <div className="print-table-wrapper hidden overflow-x-auto rounded-xl border border-[#dde7f3] md:block print:block">
            <table className="print-table w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#dde7f3] bg-[#f7fafd] text-xs font-semibold text-[#334b6b]">
                  <th className="whitespace-nowrap px-4 py-3">วันที่</th>
                  <th className="whitespace-nowrap px-4 py-3">เวลาปฏิบัติงาน</th>
                  <th className="whitespace-nowrap px-4 py-3">
                    เวลาทำงานสุทธิ
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    เรทรายชั่วโมง
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    รายได้ทั้งหมด
                  </th>
                  <th className="px-4 py-3">หมายเหตุ / OT</th>
                  <th className="no-print whitespace-nowrap px-4 py-3 text-center">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dde7f3]/80 bg-white">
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
                        "transition-colors hover:bg-[#f7fafd]",
                        isBeingEdited && "bg-[#e0f2fe]/35"
                      )}
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0f1f38] tabular-nums">
                        {formatThaiDate(record.work_date)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-[#334b6b] tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <span>
                            {normalizeTimeString(record.time_in)} -{" "}
                            {normalizeTimeString(record.time_out)}
                          </span>
                          {overnight && (
                            <span
                              title="กะข้ามเที่ยงคืน"
                              className="inline-flex items-center gap-0.5 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70"
                            >
                              <Moon className="h-2.5 w-2.5" />
                              ข้ามคืน
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#0f1f38]">
                            {formatHoursAsThaiDuration(record.decimal_hours)}
                          </span>
                          {record.break_deducted && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200/80">
                              <Coffee className="h-3 w-3" />
                              -1ชั่วโมงพัก
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                        <span className="font-medium text-[#334b6b]">
                          ฿{formatDecimal(record.hourly_rate)}
                        </span>
                        {record.is_custom_rate && (
                          <span className="ml-1.5 inline-block rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                            เฉพาะวัน
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-[#0369a1] tabular-nums">
                        ฿{formatCurrency(record.earnings)}
                      </td>

                      <td className="max-w-[220px] px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {record.ot_hours > 0 && (
                            <span className="inline-flex shrink-0 items-center rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-[#0369a1] ring-1 ring-[#0284c7]/25 tabular-nums">
                              OT +{formatDecimal(record.ot_hours)} ชม.
                            </span>
                          )}
                          {record.note ? (
                            <span className="truncate text-xs text-[#334b6b]">
                              {record.note}
                            </span>
                          ) : (
                            record.ot_hours <= 0 && (
                              <span className="text-xs text-[#627894]/70">
                                -
                              </span>
                            )
                          )}
                        </div>
                      </td>

                      <td className="no-print whitespace-nowrap px-3 py-2 text-center">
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
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#627894] transition hover:bg-rose-50 hover:text-rose-600"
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
                <tr className="border-t-2 border-[#dde7f3] bg-[#f7fafd] font-bold text-[#0f1f38]">
                  <td colSpan={2} className="px-4 py-3 text-xs">
                    รวมทั้งหมด ({summary.distinctDaysCount} วัน ·{" "}
                    {summary.recordCount} รายการ)
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums">
                    {formatMinutesThai(summary.totalMinutesForPay)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-xs text-[#627894] tabular-nums">
                    เฉลี่ย ฿{formatDecimal(summary.averageHourlyRate)}/ชม.
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-[#0369a1] tabular-nums">
                    ฿{formatCurrency(summary.totalEarnings)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#627894] tabular-nums">
                    {summary.totalOtHours > 0
                      ? `OT รวม +${formatDecimal(summary.totalOtHours)} ชม.`
                      : ""}
                  </td>
                  <td className="no-print px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
