"use client";

import { useMemo } from "react";
import {
  Calendar,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  THAI_MONTHS,
  formatThaiYear,
  padTwo,
  toBuddhistYear,
} from "@/lib/calculations";
import { cn } from "@/lib/cn";
import type { PeriodMode } from "@/types/work";

interface PeriodSwitcherProps {
  mode: PeriodMode;
  selectedYear: number;
  selectedMonth: number;
  currentYear: number;
  currentMonth: number;
  availableYears: number[];
  onModeChange: (mode: PeriodMode) => void;
  onChangePeriod: (year: number, month: number) => void;
  onJumpToCurrent: () => void;
}

export function PeriodSwitcher({
  mode,
  selectedYear,
  selectedMonth,
  currentYear,
  currentMonth,
  availableYears,
  onModeChange,
  onChangePeriod,
  onJumpToCurrent,
}: PeriodSwitcherProps) {
  const yearRange = useMemo(() => {
    const allYears = [currentYear, selectedYear, ...availableYears];
    const minYear = Math.min(...allYears) - 1;
    const maxYear = Math.max(...allYears) + 1;
    const years: number[] = [];
    for (let y = maxYear; y >= minYear; y -= 1) {
      years.push(y);
    }
    return years;
  }, [availableYears, currentYear, selectedYear]);

  const isCurrentPeriod =
    mode === "monthly"
      ? selectedYear === currentYear && selectedMonth === currentMonth
      : selectedYear === currentYear;

  const handlePrevious = () => {
    if (mode === "yearly") {
      onChangePeriod(selectedYear - 1, selectedMonth);
      return;
    }
    if (selectedMonth === 1) {
      onChangePeriod(selectedYear - 1, 12);
    } else {
      onChangePeriod(selectedYear, selectedMonth - 1);
    }
  };

  const handleNext = () => {
    if (mode === "yearly") {
      onChangePeriod(selectedYear + 1, selectedMonth);
      return;
    }
    if (selectedMonth === 12) {
      onChangePeriod(selectedYear + 1, 1);
    } else {
      onChangePeriod(selectedYear, selectedMonth + 1);
    }
  };

  return (
    <section className="no-print surface-card rounded-3xl p-3.5 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Segmented Mode Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e0f2fe] to-[#bae6fd]/60 text-[#0369a1] md:flex">
            <Calendar className="h-4.5 w-4.5" />
          </div>
          <div
            className="grid w-full grid-cols-2 rounded-2xl border border-[#d8e4f2] bg-[#f3f8fd] p-1 sm:w-auto sm:min-w-[216px]"
            role="tablist"
            aria-label="เลือกรูปแบบรอบเวลา"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "monthly"}
              onClick={() => onModeChange("monthly")}
              className={cn(
                "min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-all",
                mode === "monthly"
                  ? "bg-gradient-to-r from-[#062849] to-[#0369a1] text-white shadow-sm"
                  : "text-[#334b6b] hover:text-[#0c1b33]"
              )}
            >
              รายเดือน
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "yearly"}
              onClick={() => onModeChange("yearly")}
              className={cn(
                "min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-all",
                mode === "yearly"
                  ? "bg-gradient-to-r from-[#062849] to-[#0369a1] text-white shadow-sm"
                  : "text-[#334b6b] hover:text-[#0c1b33]"
              )}
            >
              รายปี
            </button>
          </div>
        </div>

        {/* Period Navigation + Dropdown + Current Shortcut */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevious}
              aria-label={mode === "monthly" ? "เดือนก่อนหน้า" : "ปีก่อนหน้า"}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] text-[#334b6b] transition hover:border-[#0ea5e9]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1] active:scale-[0.97]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="relative min-w-0 flex-1 sm:min-w-[230px]">
              {mode === "monthly" ? (
                <select
                  aria-label="เลือกเดือนและปี"
                  value={`${selectedYear}-${padTwo(selectedMonth)}`}
                  onChange={(event) => {
                    const [yStr, mStr] = event.target.value.split("-");
                    const y = Number.parseInt(yStr, 10);
                    const m = Number.parseInt(mStr, 10);
                    if (!Number.isNaN(y) && !Number.isNaN(m)) {
                      onChangePeriod(y, m);
                    }
                  }}
                  className="min-h-[44px] w-full appearance-none rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-4 pr-10 text-sm font-semibold text-[#0c1b33] tabular-nums transition hover:border-[#0ea5e9]/50 focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
                >
                  {yearRange.map((year) => (
                    <optgroup key={year} label={`พ.ศ. ${toBuddhistYear(year)}`}>
                      {THAI_MONTHS.map((monthName, index) => {
                        const monthNum = index + 1;
                        return (
                          <option
                            key={`${year}-${padTwo(monthNum)}`}
                            value={`${year}-${padTwo(monthNum)}`}
                          >
                            {monthName} {toBuddhistYear(year)}
                          </option>
                        );
                      })}
                    </optgroup>
                  ))}
                </select>
              ) : (
                <select
                  aria-label="เลือกปี"
                  value={String(selectedYear)}
                  onChange={(event) => {
                    const y = Number.parseInt(event.target.value, 10);
                    if (!Number.isNaN(y)) {
                      onChangePeriod(y, selectedMonth);
                    }
                  }}
                  className="min-h-[44px] w-full appearance-none rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] pl-4 pr-10 text-sm font-semibold text-[#0c1b33] tabular-nums transition hover:border-[#0ea5e9]/50 focus:border-[#0ea5e9] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0ea5e9]/15"
                >
                  {yearRange.map((year) => (
                    <option key={year} value={String(year)}>
                      {formatThaiYear(year)}
                    </option>
                  ))}
                </select>
              )}

              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#607795]"
              />
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label={mode === "monthly" ? "เดือนถัดไป" : "ปีถัดไป"}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-[#d8e4f2] bg-[#f5f9fe] text-[#334b6b] transition hover:border-[#0ea5e9]/50 hover:bg-[#e0f2fe]/60 hover:text-[#0369a1] active:scale-[0.97]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToCurrent}
            disabled={isCurrentPeriod}
            className={cn(
              "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition",
              isCurrentPeriod
                ? "cursor-default border-[#d8e4f2] bg-[#f5f9fe] text-[#607795]"
                : "border-[#0284c7]/30 bg-[#e0f2fe]/70 text-[#0369a1] hover:bg-[#bae6fd]/60 active:scale-[0.98]"
            )}
          >
            <CalendarCheck className="h-4 w-4 shrink-0" />
            <span>{mode === "monthly" ? "เดือนปัจจุบัน" : "ปีปัจจุบัน"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
