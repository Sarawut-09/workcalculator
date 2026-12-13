"use client";

import {
  ClipboardList,
  Coffee,
  Download,
  Moon,
  MoveHorizontal,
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
      {/* Toolbar */}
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-3.5 text-xs font-semibold text-[#334b6b] transition hover:border-[#0284c7]/40 hover:bg-[#f7fafd] hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>ส่งออก Excel / CSV</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-3.5 text-xs font-semibold text-[#334b6b] transition hover:border-[#0284c7]/40 hover:bg-[#f7fafd] hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>พิมพ์รายงาน / PDF</span>
          </button>

          <button
            type="button"
            onClick={onClearPeriod}
            disabled={records.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/80 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>ล้างรายการทั้งหมด</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-2.5 rounded-xl border border-[#dde7f3] p-4">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 w-full animate-pulse rounded-lg bg-[#f3f7fc]"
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
            เริ่มต้นกรอกวันที่และเวลาเข้า-ออกงานจากฟอร์มด้านซ้าย
            ระบบจะคำนวณชั่วโมงทำงานสุทธิและรายได้ให้อัตโนมัติทันที
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Horizontal Swipe Hint */}
          <div className="no-print flex items-center gap-1.5 text-xs text-[#627894] md:hidden">
            <MoveHorizontal className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />
            <span>ปัดตารางไปทางซ้าย-ขวาเพื่อดูรายละเอียดทั้งหมด</span>
          </div>

          <div className="print-table-wrapper overflow-x-auto rounded-xl border border-[#dde7f3]">
            <table className="print-table w-full min-w-[720px] border-collapse text-left text-sm">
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
