export interface UserSettings {
  user_id: string;
  default_rate: number;
  auto_break_deduction: boolean;
  updated_at: string;
}

export interface UserSettingsInput {
  default_rate: number;
  auto_break_deduction: boolean;
}

export interface WorkRecord {
  id: string;
  user_id: string;
  work_date: string; // YYYY-MM-DD
  time_in: string; // HH:MM or HH:MM:SS
  time_out: string; // HH:MM or HH:MM:SS
  hourly_rate: number;
  is_custom_rate: boolean;
  decimal_hours: number;
  ot_hours: number;
  total_hours_for_pay: number;
  extra_pay: number;
  earnings: number;
  break_deducted: boolean;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface WorkRecordPayload {
  work_date: string;
  time_in: string;
  time_out: string;
  hourly_rate: number;
  is_custom_rate: boolean;
  decimal_hours: number;
  ot_hours: number;
  total_hours_for_pay: number;
  extra_pay: number;
  earnings: number;
  break_deducted: boolean;
  note: string;
}

export type PeriodMode = "monthly" | "yearly";

export type DashboardTab = "records" | "history" | "analytics";

export interface CalculationPreview {
  rawMinutes: number;
  netMinutes: number;
  breakDeducted: boolean;
  isOvernight: boolean;
  decimalHours: number;
  otHours: number;
  totalHoursForPay: number;
  hourlyRate: number;
  isCustomRate: boolean;
  extraPay: number;
  earnings: number;
  isValid: boolean;
}

export interface PeriodSummary {
  totalEarnings: number;
  totalHoursForPay: number;
  totalRegularHours: number;
  totalOtHours: number;
  totalExtraPay: number;
  totalMinutesForPay: number;
  totalRegularMinutes: number;
  recordCount: number;
  distinctDaysCount: number;
  averageHourlyRate: number;
}

export interface MonthlyHistoryItem {
  key: string; // YYYY-MM
  year: number;
  month: number; // 1-12
  label: string;
  recordCount: number;
  distinctDaysCount: number;
  totalHoursForPay: number;
  totalMinutesForPay: number;
  totalEarnings: number;
}

export interface YearlyHistoryItem {
  key: string; // YYYY
  year: number;
  label: string;
  activeMonthsCount: number;
  recordCount: number;
  distinctDaysCount: number;
  totalHoursForPay: number;
  totalMinutesForPay: number;
  totalEarnings: number;
}

export interface AnalyticsMetrics {
  highestDailyEarnings: number;
  highestDailyEarningsDate: string | null;
  averageHoursPerDay: number;
  averageMinutesPerDay: number;
  averageEarningsPerDay: number;
  totalOtHours: number;
  totalOtEarnings: number;
  totalExtraPay: number;
  extraPayCount: number;
  breakDeductedCount: number;
  overnightShiftCount: number;
  customRateCount: number;
  distinctDaysCount: number;
  dailyBreakdown: Array<{
    date: string;
    earnings: number;
    hours: number;
  }>;
}
