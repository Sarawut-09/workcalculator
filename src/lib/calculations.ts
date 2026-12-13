import type {
  AnalyticsMetrics,
  CalculationPreview,
  MonthlyHistoryItem,
  PeriodMode,
  PeriodSummary,
  WorkRecord,
  YearlyHistoryItem,
} from "@/types/work";

export const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
] as const;

export const THAI_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
] as const;

export const THAI_WEEKDAYS_SHORT = [
  "อา.",
  "จ.",
  "อ.",
  "พ.",
  "พฤ.",
  "ศ.",
  "ส.",
] as const;

export const BREAK_THRESHOLD_MINUTES = 300; // 5 hours
export const BREAK_DEDUCTION_MINUTES = 60; // 1 hour

export function toBuddhistYear(adYear: number): number {
  return adYear + 543;
}

export function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

export function normalizeTimeString(time: string): string {
  if (!time) return "00:00";
  const parts = time.trim().split(":");
  if (parts.length < 2) return "00:00";
  const hours = Number.parseInt(parts[0], 10);
  const minutes = Number.parseInt(parts[1], 10);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return "00:00";
  return `${padTwo(Math.max(0, Math.min(23, hours)))}:${padTwo(
    Math.max(0, Math.min(59, minutes))
  )}`;
}

export function parseTimeToMinutes(time: string): number | null {
  if (!time) return null;
  const parts = time.trim().split(":");
  if (parts.length < 2) return null;
  const hours = Number.parseInt(parts[0], 10);
  const minutes = Number.parseInt(parts[1], 10);
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

export function isOvernightShift(timeIn: string, timeOut: string): boolean {
  const start = parseTimeToMinutes(timeIn);
  const end = parseTimeToMinutes(timeOut);
  if (start === null || end === null) return false;
  return end < start;
}

export function calculateShiftPreview(params: {
  timeIn: string;
  timeOut: string;
  defaultRate: number;
  customRateInput: string;
  otHoursInput: number;
  extraPayInput?: string;
  autoBreakDeduction: boolean;
}): CalculationPreview {
  const {
    timeIn,
    timeOut,
    defaultRate,
    customRateInput,
    otHoursInput,
    extraPayInput = "",
    autoBreakDeduction,
  } = params;

  const trimmedCustom = customRateInput.trim();
  const parsedCustom =
    trimmedCustom !== "" ? Number.parseFloat(trimmedCustom) : Number.NaN;
  const isCustomRate =
    trimmedCustom !== "" && !Number.isNaN(parsedCustom) && parsedCustom >= 0;
  const effectiveRate = isCustomRate
    ? parsedCustom
    : Number.isFinite(defaultRate) && defaultRate >= 0
      ? defaultRate
      : 0;

  const safeOtHours =
    Number.isFinite(otHoursInput) && otHoursInput >= 0 ? otHoursInput : 0;

  const trimmedExtra = extraPayInput.trim();
  const parsedExtra =
    trimmedExtra !== "" ? Number.parseFloat(trimmedExtra) : Number.NaN;
  const safeExtraPay =
    trimmedExtra !== "" && Number.isFinite(parsedExtra) && parsedExtra >= 0
      ? parsedExtra
      : 0;

  const startMinutes = parseTimeToMinutes(timeIn);
  const endMinutes = parseTimeToMinutes(timeOut);

  if (startMinutes === null || endMinutes === null) {
    return {
      rawMinutes: 0,
      netMinutes: 0,
      breakDeducted: false,
      isOvernight: false,
      decimalHours: 0,
      otHours: safeOtHours,
      totalHoursForPay: safeOtHours,
      hourlyRate: effectiveRate,
      isCustomRate,
      extraPay: Number(safeExtraPay.toFixed(2)),
      earnings: 0,
      isValid: false,
    };
  }

  let rawMinutes = endMinutes - startMinutes;
  let overnight = false;
  if (rawMinutes < 0) {
    rawMinutes += 1440;
    overnight = true;
  }

  if (rawMinutes <= 0) {
    return {
      rawMinutes: 0,
      netMinutes: 0,
      breakDeducted: false,
      isOvernight: false,
      decimalHours: 0,
      otHours: safeOtHours,
      totalHoursForPay: safeOtHours,
      hourlyRate: effectiveRate,
      isCustomRate,
      extraPay: Number(safeExtraPay.toFixed(2)),
      earnings: 0,
      isValid: false,
    };
  }

  const breakDeducted =
    autoBreakDeduction && rawMinutes >= BREAK_THRESHOLD_MINUTES;
  const netMinutes = breakDeducted
    ? rawMinutes - BREAK_DEDUCTION_MINUTES
    : rawMinutes;

  const exactDecimalHours = netMinutes / 60;
  const exactTotalHours = exactDecimalHours + safeOtHours;
  const earnings =
    Math.round((exactTotalHours * effectiveRate + safeExtraPay) * 100) / 100;

  return {
    rawMinutes,
    netMinutes,
    breakDeducted,
    isOvernight: overnight,
    decimalHours: Number(exactDecimalHours.toFixed(4)),
    otHours: Number(safeOtHours.toFixed(2)),
    totalHoursForPay: Number(exactTotalHours.toFixed(4)),
    hourlyRate: Number(effectiveRate.toFixed(2)),
    isCustomRate,
    extraPay: Number(safeExtraPay.toFixed(2)),
    earnings,
    isValid: true,
  };
}

export function formatMinutesThai(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  if (hours === 0 && minutes === 0) return "0 ชม. 0 นาที";
  if (minutes === 0) return `${hours.toLocaleString("th-TH")} ชม.`;
  if (hours === 0) return `${minutes} นาที`;
  return `${hours.toLocaleString("th-TH")} ชม. ${minutes} นาที`;
}

export function formatHoursAsThaiDuration(decimalHours: number): string {
  return formatMinutesThai(Math.round(decimalHours * 60));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDecimal(value: number, digits = 2): string {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatThaiDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number.parseInt(parts[0], 10);
  const month = Number.parseInt(parts[1], 10);
  const day = Number.parseInt(parts[2], 10);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) {
    return isoDate;
  }
  const dateObj = new Date(year, month - 1, day);
  const weekday = THAI_WEEKDAYS_SHORT[dateObj.getDay()] ?? "";
  const monthShort = THAI_MONTHS_SHORT[month - 1] ?? "";
  return `${weekday} ${day} ${monthShort} ${toBuddhistYear(year)}`;
}

export function formatThaiDateLong(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number.parseInt(parts[0], 10);
  const month = Number.parseInt(parts[1], 10);
  const day = Number.parseInt(parts[2], 10);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) {
    return isoDate;
  }
  const monthFull = THAI_MONTHS[month - 1] ?? "";
  return `${day} ${monthFull} พ.ศ. ${toBuddhistYear(year)}`;
}

export function formatThaiMonthYear(year: number, month: number): string {
  const monthName = THAI_MONTHS[month - 1] ?? "";
  return `${monthName} พ.ศ. ${toBuddhistYear(year)}`;
}

export function formatThaiYear(year: number): string {
  return `ปี พ.ศ. ${toBuddhistYear(year)}`;
}

export function getPeriodLabel(
  mode: PeriodMode,
  year: number,
  month: number
): string {
  return mode === "monthly"
    ? formatThaiMonthYear(year, month)
    : formatThaiYear(year);
}

export function filterRecordsByPeriod(
  records: WorkRecord[],
  mode: PeriodMode,
  year: number,
  month: number
): WorkRecord[] {
  const yearPrefix = `${year}-`;
  const monthPrefix = `${year}-${padTwo(month)}-`;

  return records
    .filter((record) =>
      mode === "monthly"
        ? record.work_date.startsWith(monthPrefix)
        : record.work_date.startsWith(yearPrefix)
    )
    .sort((a, b) => {
      if (a.work_date !== b.work_date) {
        return b.work_date.localeCompare(a.work_date);
      }
      return b.time_in.localeCompare(a.time_in);
    });
}

export function calculatePeriodSummary(records: WorkRecord[]): PeriodSummary {
  let totalEarnings = 0;
  let totalHoursForPay = 0;
  let totalRegularHours = 0;
  let totalOtHours = 0;
  let totalExtraPay = 0;
  const uniqueDates = new Set<string>();

  for (const record of records) {
    totalEarnings += Number(record.earnings) || 0;
    totalHoursForPay += Number(record.total_hours_for_pay) || 0;
    totalRegularHours += Number(record.decimal_hours) || 0;
    totalOtHours += Number(record.ot_hours) || 0;
    totalExtraPay += Number(record.extra_pay) || 0;
    uniqueDates.add(record.work_date);
  }

  const averageHourlyRate =
    totalHoursForPay > 0 ? totalEarnings / totalHoursForPay : 0;

  return {
    totalEarnings: Math.round(totalEarnings * 100) / 100,
    totalHoursForPay,
    totalRegularHours,
    totalOtHours,
    totalExtraPay: Math.round(totalExtraPay * 100) / 100,
    totalMinutesForPay: Math.round(totalHoursForPay * 60),
    totalRegularMinutes: Math.round(totalRegularHours * 60),
    recordCount: records.length,
    distinctDaysCount: uniqueDates.size,
    averageHourlyRate: Math.round(averageHourlyRate * 100) / 100,
  };
}

export function groupRecordsByMonth(records: WorkRecord[]): MonthlyHistoryItem[] {
  const map = new Map<
    string,
    {
      year: number;
      month: number;
      recordCount: number;
      dates: Set<string>;
      totalHoursForPay: number;
      totalEarnings: number;
    }
  >();

  for (const record of records) {
    const parts = record.work_date.split("-");
    if (parts.length < 2) continue;
    const year = Number.parseInt(parts[0], 10);
    const month = Number.parseInt(parts[1], 10);
    if (Number.isNaN(year) || Number.isNaN(month)) continue;
    const key = `${year}-${padTwo(month)}`;

    const existing = map.get(key) ?? {
      year,
      month,
      recordCount: 0,
      dates: new Set<string>(),
      totalHoursForPay: 0,
      totalEarnings: 0,
    };

    existing.recordCount += 1;
    existing.dates.add(record.work_date);
    existing.totalHoursForPay += Number(record.total_hours_for_pay) || 0;
    existing.totalEarnings += Number(record.earnings) || 0;
    map.set(key, existing);
  }

  return Array.from(map.entries())
    .map(([key, item]) => ({
      key,
      year: item.year,
      month: item.month,
      label: formatThaiMonthYear(item.year, item.month),
      recordCount: item.recordCount,
      distinctDaysCount: item.dates.size,
      totalHoursForPay: item.totalHoursForPay,
      totalMinutesForPay: Math.round(item.totalHoursForPay * 60),
      totalEarnings: Math.round(item.totalEarnings * 100) / 100,
    }))
    .sort((a, b) => b.key.localeCompare(a.key));
}

export function groupRecordsByYear(records: WorkRecord[]): YearlyHistoryItem[] {
  const map = new Map<
    string,
    {
      year: number;
      months: Set<string>;
      recordCount: number;
      dates: Set<string>;
      totalHoursForPay: number;
      totalEarnings: number;
    }
  >();

  for (const record of records) {
    const parts = record.work_date.split("-");
    if (parts.length < 2) continue;
    const year = Number.parseInt(parts[0], 10);
    const month = parts[1];
    if (Number.isNaN(year)) continue;
    const key = String(year);

    const existing = map.get(key) ?? {
      year,
      months: new Set<string>(),
      recordCount: 0,
      dates: new Set<string>(),
      totalHoursForPay: 0,
      totalEarnings: 0,
    };

    existing.months.add(`${year}-${month}`);
    existing.recordCount += 1;
    existing.dates.add(record.work_date);
    existing.totalHoursForPay += Number(record.total_hours_for_pay) || 0;
    existing.totalEarnings += Number(record.earnings) || 0;
    map.set(key, existing);
  }

  return Array.from(map.entries())
    .map(([key, item]) => ({
      key,
      year: item.year,
      label: formatThaiYear(item.year),
      activeMonthsCount: item.months.size,
      recordCount: item.recordCount,
      distinctDaysCount: item.dates.size,
      totalHoursForPay: item.totalHoursForPay,
      totalMinutesForPay: Math.round(item.totalHoursForPay * 60),
      totalEarnings: Math.round(item.totalEarnings * 100) / 100,
    }))
    .sort((a, b) => b.year - a.year);
}

export function calculateAnalyticsMetrics(
  records: WorkRecord[]
): AnalyticsMetrics {
  const dailyMap = new Map<string, { earnings: number; hours: number }>();
  let totalOtHours = 0;
  let totalOtEarnings = 0;
  let totalExtraPay = 0;
  let extraPayCount = 0;
  let breakDeductedCount = 0;
  let overnightShiftCount = 0;
  let customRateCount = 0;

  for (const record of records) {
    const earnings = Number(record.earnings) || 0;
    const hours = Number(record.total_hours_for_pay) || 0;
    const ot = Number(record.ot_hours) || 0;
    const rate = Number(record.hourly_rate) || 0;
    const extraPay = Number(record.extra_pay) || 0;

    const current = dailyMap.get(record.work_date) ?? { earnings: 0, hours: 0 };
    current.earnings += earnings;
    current.hours += hours;
    dailyMap.set(record.work_date, current);

    totalOtHours += ot;
    totalOtEarnings += ot * rate;
    totalExtraPay += extraPay;
    if (extraPay > 0) extraPayCount += 1;
    if (record.break_deducted) breakDeductedCount += 1;
    if (isOvernightShift(record.time_in, record.time_out)) {
      overnightShiftCount += 1;
    }
    if (record.is_custom_rate) customRateCount += 1;
  }

  const dailyBreakdown = Array.from(dailyMap.entries())
    .map(([date, data]) => ({
      date,
      earnings: Math.round(data.earnings * 100) / 100,
      hours: data.hours,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  let highestDailyEarnings = 0;
  let highestDailyEarningsDate: string | null = null;
  let totalDailyHours = 0;
  let totalDailyEarnings = 0;

  for (const day of dailyBreakdown) {
    totalDailyHours += day.hours;
    totalDailyEarnings += day.earnings;
    if (day.earnings > highestDailyEarnings) {
      highestDailyEarnings = day.earnings;
      highestDailyEarningsDate = day.date;
    }
  }

  const distinctDaysCount = dailyBreakdown.length;
  const averageHoursPerDay =
    distinctDaysCount > 0 ? totalDailyHours / distinctDaysCount : 0;
  const averageEarningsPerDay =
    distinctDaysCount > 0 ? totalDailyEarnings / distinctDaysCount : 0;

  return {
    highestDailyEarnings: Math.round(highestDailyEarnings * 100) / 100,
    highestDailyEarningsDate,
    averageHoursPerDay,
    averageMinutesPerDay: Math.round(averageHoursPerDay * 60),
    averageEarningsPerDay: Math.round(averageEarningsPerDay * 100) / 100,
    totalOtHours: Math.round(totalOtHours * 100) / 100,
    totalOtEarnings: Math.round(totalOtEarnings * 100) / 100,
    totalExtraPay: Math.round(totalExtraPay * 100) / 100,
    extraPayCount,
    breakDeductedCount,
    overnightShiftCount,
    customRateCount,
    distinctDaysCount,
    dailyBreakdown,
  };
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateWorkRecordsCsv(
  records: WorkRecord[],
  periodLabel: string
): string {
  const summary = calculatePeriodSummary(records);
  const headers = [
    "วันที่ (YYYY-MM-DD)",
    "วันที่ (รูปแบบไทย)",
    "เวลาเข้างาน",
    "เวลาเลิกงาน",
    "หักพักเที่ยง 1 ชม.",
    "ชั่วโมงทำงานสุทธิ (ชม.)",
    "เวลาทำงานสุทธิ",
    "OT พิเศษ (ชม.)",
    "รวมชั่วโมงคิดเงิน (ชม.)",
    "อัตราค่าจ้าง (บาท/ชม.)",
    "ประเภทเรท",
    "ค่าอื่นๆ (บาท)",
    "รายได้รวม (บาท)",
    "หมายเหตุ",
  ];

  const rows = records.map((record) => [
    record.work_date,
    formatThaiDate(record.work_date),
    normalizeTimeString(record.time_in),
    normalizeTimeString(record.time_out),
    record.break_deducted ? "หัก 1 ชั่วโมง" : "ไม่หัก",
    Number(record.decimal_hours).toFixed(4),
    formatHoursAsThaiDuration(Number(record.decimal_hours)),
    Number(record.ot_hours).toFixed(2),
    Number(record.total_hours_for_pay).toFixed(4),
    Number(record.hourly_rate).toFixed(2),
    record.is_custom_rate ? "เรทเฉพาะวัน" : "เรทเริ่มต้น",
    Number(record.extra_pay || 0).toFixed(2),
    Number(record.earnings).toFixed(2),
    record.note || "",
  ]);

  const footerRows = [
    [],
    ["สรุปรายงาน", periodLabel],
    ["จำนวนวันที่บันทึก (วัน)", summary.distinctDaysCount],
    ["จำนวนรายการทั้งหมด", summary.recordCount],
    [
      "เวลาทำงานรวมทั้งหมด",
      formatMinutesThai(summary.totalMinutesForPay),
      `${summary.totalHoursForPay.toFixed(4)} ชม.`,
    ],
    ["อัตราค่าจ้างเฉลี่ย (บาท/ชม.)", summary.averageHourlyRate.toFixed(2)],
    ["ค่าอื่นๆ รวมทั้งหมด (บาท)", summary.totalExtraPay.toFixed(2)],
    ["รายได้รวมทั้งหมด (บาท)", summary.totalEarnings.toFixed(2)],
  ];

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ...footerRows.map((row) => row.map(escapeCsvCell).join(",")),
  ];

  // UTF-8 BOM ensures Thai text opens cleanly in Microsoft Excel
  return `\uFEFF${csvLines.join("\r\n")}`;
}

export function downloadWorkRecordsCsv(
  records: WorkRecord[],
  mode: PeriodMode,
  year: number,
  month: number
): void {
  const periodLabel = getPeriodLabel(mode, year, month);
  const csvContent = generateWorkRecordsCsv(records, periodLabel);
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const fileSuffix =
    mode === "monthly" ? `${year}-${padTwo(month)}` : `${year}`;
  const link = document.createElement("a");
  link.href = url;
  link.download = `work-calculator-${fileSuffix}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getDefaultDateForPeriod(
  mode: PeriodMode,
  year: number,
  month: number,
  todayIso: string
): string {
  const [todayYearStr, todayMonthStr] = todayIso.split("-");
  const todayYear = Number.parseInt(todayYearStr, 10);
  const todayMonth = Number.parseInt(todayMonthStr, 10);

  if (mode === "monthly") {
    if (year === todayYear && month === todayMonth) {
      return todayIso;
    }
    return `${year}-${padTwo(month)}-01`;
  }

  if (year === todayYear) {
    return todayIso;
  }
  return `${year}-${padTwo(month)}-01`;
}
