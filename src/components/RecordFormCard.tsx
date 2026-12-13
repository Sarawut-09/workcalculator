"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Coffee,
  Coins,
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
  formatThaiDate,
  getDefaultDateForPeriod,
  normalizeTimeString,
} from "@/lib/calculations";
import { cn } from "@/lib/cn";
import type { PeriodMode, WorkRecord, WorkRecordPayload } from "@/types/work";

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
  const [extraPayInput, setExtraPayInput] = useState<string>(() =>
    editingRecord && editingRecord.extra_pay > 0
      ? String(editingRecord.extra_pay)
      : ""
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
        extraPayInput,
        autoBreakDeduction,
      }),
    [
      autoBreakDeduction,
      customRateInput,
      defaultRate,
      extraPayInput,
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
        setValidationError(
          "อัตราค่าจ้างเฉพาะวันต้องเป็นตัวเลขที่มากกว่าหรือเท่ากับ 0"
        );
        return;
      }
    }

    if (extraPayInput.trim() !== "") {
      const parsedExtra = Number.parseFloat(extraPayInput);
      if (Number.isNaN(parsedExtra) || parsedExtra < 0) {
        setValidationError(
          "ค่าอื่นๆ ต้องเป็นตัวเลขที่มากกว่าหรือเท่ากับ 0"
        );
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
      extra_pay: preview.extraPay,
      earnings: preview.earnings,
      break_deducted: preview.breakDeducted,
      note: note.trim(),
    };

    onSubmitRecord(payload, editingRecord?.id);

    if (!editingRecord) {
      setCustomRateInput("");
      setOtHours(0);
      setExtraPayInput("");
      setNote("");
    }
  };

  return (
    <section
      id="record-form-card"
      className={cn(
        "surface-card overflow-hidden rounded-3xl p-5 transition",
        editingRecord && "ring-2 ring-[#0ea5e9]/40"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl",
              editingRecord
                ? "bg-gradient-to-br from-[#062849] to-[#0369a1] text-white"
                : "bg-gradient-to-br from-[#e0f2fe] to-[#bae6fd]/60 text-[#0369a1]"
            )}
          >
            {editingRecord ? (
              <Pencil className="h-4.5 w-4.5" />
            ) : (
              <CalendarPlus className="h-4.5 w-4.5" />
            )}
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0c1b33]">
              {editingRecord ? "แก้ไขวันทำงาน" : "บันทึกวันทำงาน"}
            </h2>
            {editingRecord && (
              <p className="text-xs font-semibold text-[#0284c7] tabular-nums">
                กำลังแก้ไขวันที่ {editingRecord.work_date}
              </p>
            )}
          </div>
        </div>

        {editingRecord && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="ยกเลิกการแก้ไข"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#607795] transition hover:bg-[#f3f8fd] hover:text-[#0c1b33]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {validationError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* Work Date — Centered native inline on Desktop, pixel-perfect display + native picker overlay on Touch */}
        <div className="min-w-0">
          <span className="mb-1.5 block text-xs font-semibold text-[#334b6b]">
            วันที่ทำงาน
          </span>
          <label
            htmlFor="work-date"
            className="relative flex h-12 w-full min-w-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] px-3.5 transition focus-within:border-[#0ea5e9] focus-within:bg-white focus-within:ring-3 focus-within:ring-[#0ea5e9]/15"
          >
            <CalendarDays className="desktop-picker-icon h-4 w-4 shrink-0 text-[#0284c7]" />
            <span
              aria-hidden="true"
              className="touch-picker-display pointer-events-none w-full min-w-0 items-center justify-between gap-2"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#0284c7]" />
                <span className="truncate text-sm font-semibold text-[#0c1b33] tabular-nums">
                  {formatThaiDate(workDate)}
                </span>
              </span>
              <CalendarDays className="h-4 w-4 shrink-0 text-[#607795]/75" />
            </span>
            <input
              id="work-date"
              type="date"
              required
              aria-label="วันที่ทำงาน"
              value={workDate}
              onChange={(event) => setWorkDate(event.target.value)}
              className="touch-picker-input h-6 w-full min-w-0 max-w-full appearance-none border-0 bg-transparent p-0 text-sm font-semibold leading-6 text-[#0c1b33] tabular-nums focus:outline-none"
            />
          </label>
        </div>

        {/* Time In & Time Out — Clean 2-column native pickers (centered on iOS, Android & Desktop) */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {/* Time In */}
          <div className="min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-[#334b6b]">
              เวลาเข้างาน
            </span>
            <label
              htmlFor="time-in"
              className="relative flex h-12 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] px-3 transition focus-within:border-[#0ea5e9] focus-within:bg-white focus-within:ring-3 focus-within:ring-[#0ea5e9]/15"
            >
              <Clock className="desktop-picker-icon h-4 w-4 shrink-0 text-[#0284c7]" />
              <span
                aria-hidden="true"
                className="touch-picker-display pointer-events-none w-full min-w-0 items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#0284c7]" />
                  <span className="truncate text-sm font-bold text-[#0c1b33] tabular-nums">
                    {normalizeTimeString(timeIn)}
                  </span>
                </span>
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#607795]/75" />
              </span>
              <input
                id="time-in"
                type="time"
                required
                aria-label="เวลาเข้างาน"
                value={timeIn}
                onChange={(event) => setTimeIn(event.target.value)}
                className="touch-picker-input h-6 w-full min-w-0 max-w-full appearance-none border-0 bg-transparent p-0 text-sm font-bold leading-6 text-[#0c1b33] tabular-nums focus:outline-none"
              />
            </label>
          </div>

          {/* Time Out */}
          <div className="min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-[#334b6b]">
              เวลาเลิกงาน
            </span>
            <label
              htmlFor="time-out"
              className="relative flex h-12 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] px-3 transition focus-within:border-[#0ea5e9] focus-within:bg-white focus-within:ring-3 focus-within:ring-[#0ea5e9]/15"
            >
              <Clock className="desktop-picker-icon h-4 w-4 shrink-0 text-[#0284c7]" />
              <span
                aria-hidden="true"
                className="touch-picker-display pointer-events-none w-full min-w-0 items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#0284c7]" />
                  <span className="truncate text-sm font-bold text-[#0c1b33] tabular-nums">
                    {normalizeTimeString(timeOut)}
                  </span>
                </span>
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#607795]/75" />
              </span>
              <input
                id="time-out"
                type="time"
                required
                aria-label="เวลาเลิกงาน"
                value={timeOut}
                onChange={(event) => setTimeOut(event.target.value)}
                className="touch-picker-input h-6 w-full min-w-0 max-w-full appearance-none border-0 bg-transparent p-0 text-sm font-bold leading-6 text-[#0c1b33] tabular-nums focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Custom Hourly Rate */}
        <div>
          <label
            htmlFor="custom-rate"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            เรทเฉพาะวัน{" "}
            <span className="font-normal text-[#607795]">(ไม่บังคับ)</span>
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
              placeholder={`ค่าเริ่มต้น (${formatDecimal(defaultRate)} บาท/ชม.)`}
              className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-3.5 pr-20 text-sm font-medium text-[#0c1b33] placeholder:text-[#607795]/75 tabular-nums transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#607795]">
              บาท/ชม.
            </span>
          </div>
        </div>

        {/* Special OT Hours */}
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
              className="flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] text-[#334b6b] transition hover:border-[#0ea5e9]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45"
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
                  setOtHours(Number.isNaN(parsed) || parsed < 0 ? 0 : parsed);
                }}
                className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-4 pr-14 text-center text-sm font-bold text-[#0c1b33] tabular-nums transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#607795]">
                ชม.
              </span>
            </div>
            <button
              type="button"
              onClick={() => adjustOtHours(0.5)}
              aria-label="เพิ่มชั่วโมง OT 0.5 ชั่วโมง"
              className="flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] text-[#334b6b] transition hover:border-[#0ea5e9]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1] active:scale-[0.96]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Extra Flat Pay (e.g. Closing Shift Allowance) */}
        <div>
          <label
            htmlFor="extra-pay"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            ค่าอื่นๆ{" "}
            <span className="font-normal text-[#607795]">(ไม่บังคับ)</span>
          </label>
          <div className="relative">
            <input
              id="extra-pay"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={extraPayInput}
              onChange={(event) => setExtraPayInput(event.target.value)}
              placeholder="เช่น ค่าปิดร้าน 10, 20, 50"
              className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-3.5 pr-14 text-sm font-medium text-[#0c1b33] placeholder:text-[#607795]/75 tabular-nums transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#607795]">
              บาท
            </span>
          </div>
        </div>

        {/* Note */}
        <div>
          <label
            htmlFor="work-note"
            className="mb-1.5 block text-xs font-semibold text-[#334b6b]"
          >
            หมายเหตุ{" "}
            <span className="font-normal text-[#607795]">(ไม่บังคับ)</span>
          </label>
          <input
            id="work-note"
            type="text"
            maxLength={200}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="เช่น กะเช้า, แทนเพื่อน, งานพิเศษ"
            className="min-h-[48px] w-full rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] px-3.5 text-sm text-[#0c1b33] placeholder:text-[#607795]/75 transition focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
          />
        </div>

        {/* Modern Luminous Live Preview Box */}
        <div className="rounded-2xl border border-[#0ea5e9]/30 bg-gradient-to-br from-[#f0f9ff] via-white to-[#e0f2fe]/55 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284c7]">
              คำนวณสด
            </span>
            <span className="text-xs font-semibold text-[#607795] tabular-nums">
              ฿{formatDecimal(preview.hourlyRate)}/ชม.
            </span>
          </div>

          {preview.isValid ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#d8e4f2]/90 bg-white p-3">
                  <p className="text-[11px] font-medium text-[#607795]">
                    เวลาสุทธิ
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-[#0c1b33] tabular-nums">
                    {formatMinutesThai(preview.netMinutes)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#607795] tabular-nums">
                    {preview.otHours > 0
                      ? `รวม OT ${formatDecimal(preview.totalHoursForPay)} ชม.`
                      : `${formatDecimal(preview.decimalHours)} ชม.`}
                  </p>
                </div>

                <div className="rounded-xl border border-[#0369a1]/20 bg-gradient-to-br from-[#062849] to-[#0369a1] p-3 text-white">
                  <p className="text-[11px] font-medium text-sky-200">
                    รายได้วันนี้
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-white tabular-nums">
                    ฿{formatCurrency(preview.earnings)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-sky-200/80">บาท</p>
                </div>
              </div>

              {(preview.breakDeducted ||
                preview.isOvernight ||
                preview.otHours > 0 ||
                preview.extraPay > 0 ||
                preview.isCustomRate) && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {preview.breakDeducted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
                      <Coffee className="h-3 w-3" />
                      -1 ชม. พัก
                    </span>
                  )}
                  {preview.isOvernight && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
                      <Moon className="h-3 w-3" />
                      ข้ามคืน
                    </span>
                  )}
                  {preview.otHours > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369a1] ring-1 ring-[#0ea5e9]/30 tabular-nums">
                      <Clock className="h-3 w-3" />
                      OT +{formatDecimal(preview.otHours)} ชม.
                    </span>
                  )}
                  {preview.extraPay > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-200/80 tabular-nums">
                      <Coins className="h-3 w-3" />
                      ค่าอื่นๆ +฿{formatDecimal(preview.extraPay)}
                    </span>
                  )}
                  {preview.isCustomRate && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                      <Check className="h-3 w-3" />
                      เรทเฉพาะวัน
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="mt-2 text-xs font-medium text-rose-600">
              เวลาเข้าและเวลาเลิกงานตรงกัน กรุณาปรับเวลาเพื่อคำนวณ
            </p>
          )}
        </div>

        {/* Submit & Cancel Buttons */}
        <div className="flex flex-col gap-2 pt-0.5">
          <button
            type="submit"
            disabled={isSubmitting || !preview.isValid}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#062849] via-[#0369a1] to-[#0284c7] px-4 text-sm font-semibold text-white shadow-md shadow-[#0369a1]/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55"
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
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#d8e4f2] bg-white px-4 text-sm font-semibold text-[#334b6b] transition hover:bg-[#f5f9fe]"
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
