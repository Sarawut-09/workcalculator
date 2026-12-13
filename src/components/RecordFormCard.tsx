"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarPlus,
  Check,
  Clock,
  Coffee,
  Loader2,
  Minus,
  Moon,
  Pencil,
  Plus,
  Save,
  X,
} from "lucide-react";
import {
  calculateShiftPreview,
  formatCurrency,
  formatDecimal,
  formatMinutesThai,
  getDefaultDateForPeriod,
  normalizeTimeString,
} from "@/lib/calculations";
import { cn } from "@/lib/cn";
import type { PeriodMode, WorkRecord, WorkRecordPayload } from "@/types/work";

const TIME_IN_PRESETS = ["08:00", "08:30", "09:00", "13:00"] as const;
const TIME_OUT_PRESETS = ["12:00", "17:00", "17:30", "18:00"] as const;

interface RecordFormCardProps {
  mode: PeriodMode;
  selectedYear: number;
  selectedMonth: number;
  todayIso: string;
  defaultRate: number;
  autoBreakDeduction: boolean;
  editingRecord: WorkRecord | null;
  isSubmitting: boolean;
  onSubmitRecord: (payload: WorkRecordPayload, editingId?: string) => void;
  onCancelEdit: () => void;
}

export function RecordFormCard({
  mode,
  selectedYear,
  selectedMonth,
  todayIso,
  defaultRate,
  autoBreakDeduction,
  editingRecord,
  isSubmitting,
  onSubmitRecord,
  onCancelEdit,
}: RecordFormCardProps) {
  const [workDate, setWorkDate] = useState<string>(() =>
    editingRecord
      ? editingRecord.work_date
      : getDefaultDateForPeriod(mode, selectedYear, selectedMonth, todayIso)
  );
  const [timeIn, setTimeIn] = useState<string>(() =>
    editingRecord ? normalizeTimeString(editingRecord.time_in) : "08:30"
  );
  const [timeOut, setTimeOut] = useState<string>(() =>
    editingRecord ? normalizeTimeString(editingRecord.time_out) : "17:30"
  );
  const [customRateInput, setCustomRateInput] = useState<string>(() =>
    editingRecord && editingRecord.is_custom_rate
      ? String(editingRecord.hourly_rate)
      : ""
  );
  const [otHours, setOtHours] = useState<number>(() =>
    editingRecord ? Number(editingRecord.ot_hours) || 0 : 0
  );
  const [note, setNote] = useState<string>(() => editingRecord?.note || "");
  const [validationError, setValidationError] = useState<string | null>(null);

  const preview = useMemo(
    () =>
      calculateShiftPreview({
        timeIn,
        timeOut,
        defaultRate,
        customRateInput,
        otHoursInput: otHours,
        autoBreakDeduction,
      }),
    [
      autoBreakDeduction,
      customRateInput,
      defaultRate,
      otHours,
      timeIn,
      timeOut,
    ]
  );

  const adjustOtHours = (delta: number) => {
    setOtHours((prev) => {
      const next = Math.round((prev + delta) * 2) / 2;
      return Math.max(0, next);
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    if (!workDate) {
      setValidationError("กรุณาเลือกวันที่ทำงาน");
      return;
    }

    if (!preview.isValid) {
      setValidationError(
        "เวลาเข้างานและเวลาเลิกงานไม่สามารถตรงกันได้ กรุณาตรวจสอบอีกครั้ง"
      );
      return;
    }

    if (customRateInput.trim() !== "") {
      const parsedCustom = Number.parseFloat(customRateInput);
      if (Number.isNaN(parsedCustom) || parsedCustom < 0) {
        setValidationError("อัตราค่าจ้างเฉพาะวันต้องเป็นตัวเลขที่มากกว่าหรือเท่ากับ 0");
        return;
      }
    }

    const payload: WorkRecordPayload = {
      work_date: workDate,
      time_in: normalizeTimeString(timeIn),
      time_out: normalizeTimeString(timeOut),
      hourly_rate: preview.hourlyRate,
      is_custom_rate: preview.isCustomRate,
      decimal_hours: preview.decimalHours,
      ot_hours: preview.otHours,
      total_hours_for_pay: preview.totalHoursForPay,
      earnings: preview.earnings,
      break_deducted: preview.breakDeducted,
      note: note.trim(),
    };

    onSubmitRecord(payload, editingRecord?.id);

    if (!editingRecord) {
      setCustomRateInput("");
      setOtHours(0);
      setNote("");
    }
  };

  return (
    <section
      id="record-form-card"
      className={cn(
        "overflow-hidden rounded-2xl border bg-white p-5 shadow-sm shadow-sky-900/5 transition",
        editingRecord
          ? "border-[#0284c7] ring-2 ring-[#0284c7]/15"
          : "border-[#dde7f3]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              editingRecord
                ? "bg-[#0369a1] text-white"
                : "bg-[#e0f2fe] text-[#0369a1]"
            )}
          >
            {editingRecord ? (
              <Pencil className="h-4.5 w-4.5" />
            ) : (
              <CalendarPlus className="h-4.5 w-4.5" />
            )}
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0f1f38]">
              {editingRecord ? "แก้ไขรายการทำงาน" : "เพิ่ม / บันทึกวันทำงาน"}
            </h2>
            {editingRecord && (
              <p className="text-xs font-medium text-[#0284c7]">
                กำลังแก้ไขข้อมูลวันที่ {editingRecord.work_date}
              </p>
            )}
          </div>
        </div>

        {editingRecord && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="ยกเลิกการแก้ไข"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#627894] transition hover:bg-[#f3f7fc] hover:text-[#0f1f38]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {validationError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* Work Date */}
        <div className="min-w-0">
          <label
            htmlFor="work-date"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            วันที่ทำงาน
          </label>
          <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#dde7f3] bg-[#f7fafd] transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/20">
            <input
              id="work-date"
              type="date"
              required
              value={workDate}
              onChange={(event) => setWorkDate(event.target.value)}
              className="block min-h-[44px] w-full max-w-full min-w-0 appearance-none bg-transparent px-3.5 text-sm font-medium text-[#0f1f38] tabular-nums focus:outline-none"
            />
          </div>
        </div>

        {/* Time In & Time Out (2 Columns with strict min-w-0 + overflow-hidden for iOS Safari) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Time In */}
          <div className="min-w-0 overflow-hidden">
            <label
              htmlFor="time-in"
              className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
            >
              เวลาเข้างาน
            </label>
            <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#dde7f3] bg-[#f7fafd] transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/20">
              <input
                id="time-in"
                type="time"
                required
                value={timeIn}
                onChange={(event) => setTimeIn(event.target.value)}
                className="block min-h-[44px] w-full max-w-full min-w-0 appearance-none bg-transparent px-3 text-sm font-semibold text-[#0f1f38] tabular-nums focus:outline-none"
              />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {TIME_IN_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTimeIn(preset)}
                  className={cn(
                    "min-h-[44px] w-full rounded-lg border text-xs font-semibold tabular-nums transition",
                    normalizeTimeString(timeIn) === preset
                      ? "border-[#0369a1] bg-[#0369a1] text-white shadow-xs"
                      : "border-[#dde7f3] bg-[#f7fafd] text-[#334b6b] hover:border-[#0284c7]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1]"
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Time Out */}
          <div className="min-w-0 overflow-hidden">
            <label
              htmlFor="time-out"
              className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
            >
              เวลาเลิกงาน
            </label>
            <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#dde7f3] bg-[#f7fafd] transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/20">
              <input
                id="time-out"
                type="time"
                required
                value={timeOut}
                onChange={(event) => setTimeOut(event.target.value)}
                className="block min-h-[44px] w-full max-w-full min-w-0 appearance-none bg-transparent px-3 text-sm font-semibold text-[#0f1f38] tabular-nums focus:outline-none"
              />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {TIME_OUT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTimeOut(preset)}
                  className={cn(
                    "min-h-[44px] w-full rounded-lg border text-xs font-semibold tabular-nums transition",
                    normalizeTimeString(timeOut) === preset
                      ? "border-[#0369a1] bg-[#0369a1] text-white shadow-xs"
                      : "border-[#dde7f3] bg-[#f7fafd] text-[#334b6b] hover:border-[#0284c7]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1]"
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Custom Hourly Rate */}
        <div>
          <label
            htmlFor="custom-rate"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            เรทรายชั่วโมงเฉพาะวัน{" "}
            <span className="font-normal text-[#627894]">(ไม่บังคับ)</span>
          </label>
          <div className="relative">
            <input
              id="custom-rate"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={customRateInput}
              onChange={(event) => setCustomRateInput(event.target.value)}
              placeholder={`ใช้ค่าเริ่มต้น (${formatDecimal(defaultRate)} บาท/ชม.)`}
              className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] pl-3.5 pr-20 text-sm text-[#0f1f38] placeholder:text-[#627894]/80 tabular-nums transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#627894]">
              บาท/ชม.
            </span>
          </div>
        </div>

        {/* Special OT Hours (step 0.5) */}
        <div>
          <label
            htmlFor="ot-hours"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            OT พิเศษ (ชั่วโมง)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustOtHours(-0.5)}
              disabled={otHours <= 0}
              aria-label="ลดชั่วโมง OT 0.5 ชั่วโมง"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#dde7f3] bg-[#f7fafd] text-[#334b6b] transition hover:border-[#0284c7]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Minus className="h-4 w-4" />
            </button>
            <div className="relative flex-1">
              <input
                id="ot-hours"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={otHours}
                onChange={(event) => {
                  const parsed = Number.parseFloat(event.target.value);
                  setOtHours(
                    Number.isNaN(parsed) || parsed < 0 ? 0 : parsed
                  );
                }}
                className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] pl-4 pr-14 text-center text-sm font-semibold text-[#0f1f38] tabular-nums transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#627894]">
                ชม.
              </span>
            </div>
            <button
              type="button"
              onClick={() => adjustOtHours(0.5)}
              aria-label="เพิ่มชั่วโมง OT 0.5 ชั่วโมง"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#dde7f3] bg-[#f7fafd] text-[#334b6b] transition hover:border-[#0284c7]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Note */}
        <div>
          <label
            htmlFor="work-note"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            บันทึกช่วยจำ{" "}
            <span className="font-normal text-[#627894]">(ไม่บังคับ)</span>
          </label>
          <input
            id="work-note"
            type="text"
            maxLength={200}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="เช่น กะเช้า, เข้าแทนเพื่อน, งานอีเวนต์พิเศษ"
            className="min-h-[44px] w-full rounded-xl border border-[#dde7f3] bg-[#f7fafd] px-3.5 text-sm text-[#0f1f38] placeholder:text-[#627894]/80 transition focus:border-[#0284c7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/20"
          />
        </div>

        {/* Live Preview Box */}
        <div className="rounded-xl border border-[#0284c7]/25 bg-[#f7fafd] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#0284c7]">
              วิเคราะห์สด (Live Preview)
            </span>
            <span className="text-xs font-medium text-[#627894] tabular-nums">
              เรท ฿{formatDecimal(preview.hourlyRate)}/ชม.
            </span>
          </div>

          {preview.isValid ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#dde7f3] bg-white p-3">
                  <p className="text-[11px] font-medium text-[#627894]">
                    เวลาทำงานจริงสุทธิ
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0f1f38] tabular-nums">
                    {formatMinutesThai(preview.netMinutes)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#627894] tabular-nums">
                    {preview.otHours > 0
                      ? `รวม OT = ${formatDecimal(preview.totalHoursForPay)} ชม.`
                      : `${formatDecimal(preview.decimalHours)} ชม.`}
                  </p>
                </div>

                <div className="rounded-lg border border-[#0369a1]/20 bg-[#e0f2fe]/35 p-3">
                  <p className="text-[11px] font-medium text-[#0369a1]">
                    รายได้ของวันนี้
                  </p>
                  <p className="mt-1 text-base font-bold text-[#0369a1] tabular-nums">
                    ฿{formatCurrency(preview.earnings)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#334b6b] tabular-nums">
                    บาท
                  </p>
                </div>
              </div>

              {(preview.breakDeducted ||
                preview.isOvernight ||
                preview.otHours > 0 ||
                preview.isCustomRate) && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {preview.breakDeducted && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200/80">
                      <Coffee className="h-3 w-3" />
                      -1 ชั่วโมงพัก
                    </span>
                  )}
                  {preview.isOvernight && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200/80">
                      <Moon className="h-3 w-3" />
                      กะข้ามเที่ยงคืน
                    </span>
                  )}
                  {preview.otHours > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-[#0369a1] ring-1 ring-[#0284c7]/25 tabular-nums">
                      <Clock className="h-3 w-3" />
                      OT +{formatDecimal(preview.otHours)} ชม.
                    </span>
                  )}
                  {preview.isCustomRate && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80">
                      <Check className="h-3 w-3" />
                      ใช้เรทเฉพาะวัน
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="mt-2 text-xs text-rose-600">
              เวลาเข้างานและเวลาเลิกงานตรงกัน กรุณาปรับเวลาเพื่อคำนวณรายได้
            </p>
          )}
        </div>

        {/* Submit & Cancel Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={isSubmitting || !preview.isValid}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0369a1] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>กำลังบันทึก...</span>
              </>
            ) : editingRecord ? (
              <>
                <Save className="h-4 w-4" />
                <span>บันทึกการแก้ไข</span>
              </>
            ) : (
              <>
                <CalendarPlus className="h-4 w-4" />
                <span>บันทึกวันทำงาน</span>
              </>
            )}
          </button>

          {editingRecord && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#dde7f3] bg-white px-4 text-sm font-medium text-[#334b6b] transition hover:bg-[#f7fafd]"
            >
              <X className="h-4 w-4" />
              <span>ยกเลิกการแก้ไข</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
