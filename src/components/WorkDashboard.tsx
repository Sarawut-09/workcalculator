"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  ClipboardList,
  History,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import {
  calculateAnalyticsMetrics,
  calculatePeriodSummary,
  downloadWorkRecordsCsv,
  filterRecordsByPeriod,
  formatThaiDateLong,
  getPeriodLabel,
  groupRecordsByMonth,
  groupRecordsByYear,
} from "@/lib/calculations";
import { cn } from "@/lib/cn";
import {
  useAddWorkRecord,
  useClearPeriodRecords,
  useDebouncedUpdateSettings,
  useDeleteWorkRecord,
  useUpdateWorkRecord,
  useUserSettings,
  useWorkRecords,
} from "@/hooks/useWorkData";
import { Header } from "@/components/Header";
import { PeriodSwitcher } from "@/components/PeriodSwitcher";
import { SummaryCards } from "@/components/SummaryCards";
import { SettingsCard } from "@/components/SettingsCard";
import { RecordFormCard } from "@/components/RecordFormCard";
import { RecordsTable } from "@/components/RecordsTable";
import { HistoryTable } from "@/components/HistoryTable";
import { AnalyticsTab } from "@/components/AnalyticsTab";
import { ConfirmModal } from "@/components/ConfirmModal";
import type {
  DashboardTab,
  PeriodMode,
  WorkRecord,
  WorkRecordPayload,
} from "@/types/work";

interface WorkDashboardProps {
  userId: string;
  userEmail: string;
  todayIso: string;
  initialYear: number;
  initialMonth: number;
}

type ConfirmState =
  | { type: "delete"; record: WorkRecord }
  | { type: "clearPeriod" }
  | null;

export function WorkDashboard({
  userId,
  userEmail,
  todayIso,
  initialYear,
  initialMonth,
}: WorkDashboardProps) {
  const [mode, setMode] = useState<PeriodMode>("monthly");
  const [selectedYear, setSelectedYear] = useState<number>(initialYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(initialMonth);
  const [activeTab, setActiveTab] = useState<DashboardTab>("records");
  const [editingRecord, setEditingRecord] = useState<WorkRecord | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  const settingsQuery = useUserSettings(userId);
  const { scheduleUpdate, isSaving: isSavingSettings } =
    useDebouncedUpdateSettings(userId);
  const recordsQuery = useWorkRecords(userId);
  const addRecordMutation = useAddWorkRecord(userId);
  const updateRecordMutation = useUpdateWorkRecord(userId);
  const deleteRecordMutation = useDeleteWorkRecord(userId);
  const clearPeriodMutation = useClearPeriodRecords(userId);

  const allRecords = useMemo(
    () => recordsQuery.data ?? [],
    [recordsQuery.data]
  );

  const defaultRate = settingsQuery.data?.default_rate ?? 100;
  const autoBreakDeduction = settingsQuery.data?.auto_break_deduction ?? true;

  const availableYears = useMemo(() => {
    const years = new Set<number>([initialYear]);
    for (const record of allRecords) {
      const y = Number.parseInt(record.work_date.slice(0, 4), 10);
      if (!Number.isNaN(y)) {
        years.add(y);
      }
    }
    return Array.from(years);
  }, [allRecords, initialYear]);

  const periodLabel = useMemo(
    () => getPeriodLabel(mode, selectedYear, selectedMonth),
    [mode, selectedMonth, selectedYear]
  );

  const periodRecords = useMemo(
    () => filterRecordsByPeriod(allRecords, mode, selectedYear, selectedMonth),
    [allRecords, mode, selectedMonth, selectedYear]
  );

  const summary = useMemo(
    () => calculatePeriodSummary(periodRecords),
    [periodRecords]
  );

  const monthlyHistory = useMemo(
    () => groupRecordsByMonth(allRecords),
    [allRecords]
  );

  const yearlyHistory = useMemo(
    () => groupRecordsByYear(allRecords),
    [allRecords]
  );

  const analytics = useMemo(
    () => calculateAnalyticsMetrics(periodRecords),
    [periodRecords]
  );

  const handleChangePeriod = useCallback((year: number, month: number) => {
    setSelectedYear(year);
    setSelectedMonth(month);
  }, []);

  const handleJumpToCurrent = useCallback(() => {
    setSelectedYear(initialYear);
    setSelectedMonth(initialMonth);
  }, [initialMonth, initialYear]);

  const handleSubmitRecord = useCallback(
    (payload: WorkRecordPayload, editingId?: string) => {
      if (editingId) {
        updateRecordMutation.mutate(
          { id: editingId, payload },
          {
            onSuccess: () => {
              setEditingRecord(null);
            },
          }
        );
      } else {
        addRecordMutation.mutate(payload);
      }

      // Sync period view if user entered a date in another month/year
      const [yStr, mStr] = payload.work_date.split("-");
      const recordYear = Number.parseInt(yStr, 10);
      const recordMonth = Number.parseInt(mStr, 10);
      if (!Number.isNaN(recordYear) && !Number.isNaN(recordMonth)) {
        if (
          mode === "monthly" &&
          (recordYear !== selectedYear || recordMonth !== selectedMonth)
        ) {
          setSelectedYear(recordYear);
          setSelectedMonth(recordMonth);
        } else if (mode === "yearly" && recordYear !== selectedYear) {
          setSelectedYear(recordYear);
        }
      }
    },
    [
      addRecordMutation,
      mode,
      selectedMonth,
      selectedYear,
      updateRecordMutation,
    ]
  );

  const handleEditRecord = useCallback((record: WorkRecord) => {
    setEditingRecord(record);
    const formElement = document.getElementById("record-form-card");
    if (formElement && window.innerWidth < 1024) {
      formElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingRecord(null);
  }, []);

  const handleRequestDelete = useCallback((record: WorkRecord) => {
    setConfirmState({ type: "delete", record });
  }, []);

  const handleRequestClearPeriod = useCallback(() => {
    if (periodRecords.length === 0) return;
    setConfirmState({ type: "clearPeriod" });
  }, [periodRecords.length]);

  const handleConfirmAction = useCallback(() => {
    if (!confirmState) return;

    if (confirmState.type === "delete") {
      const targetId = confirmState.record.id;
      deleteRecordMutation.mutate(targetId, {
        onSettled: () => {
          setConfirmState(null);
          setEditingRecord((prev) => (prev?.id === targetId ? null : prev));
        },
      });
      return;
    }

    clearPeriodMutation.mutate(
      { mode, year: selectedYear, month: selectedMonth },
      {
        onSettled: () => {
          setConfirmState(null);
          setEditingRecord(null);
        },
      }
    );
  }, [
    clearPeriodMutation,
    confirmState,
    deleteRecordMutation,
    mode,
    selectedMonth,
    selectedYear,
  ]);

  const handleExportCsv = useCallback(() => {
    if (periodRecords.length === 0) {
      toast.error("ไม่มีข้อมูลสำหรับส่งออกในช่วงเวลาที่เลือก");
      return;
    }
    downloadWorkRecordsCsv(periodRecords, mode, selectedYear, selectedMonth);
    toast.success(`ส่งออกไฟล์ CSV สำหรับ${periodLabel}เรียบร้อยแล้ว`);
  }, [mode, periodLabel, periodRecords, selectedMonth, selectedYear]);

  const handlePrint = useCallback(() => {
    if (periodRecords.length === 0) {
      toast.error("ไม่มีข้อมูลสำหรับพิมพ์รายงานในช่วงเวลาที่เลือก");
      return;
    }
    window.print();
  }, [periodRecords.length]);

  const handleSelectHistoryPeriod = useCallback(
    (nextMode: PeriodMode, year: number, month?: number) => {
      setMode(nextMode);
      setSelectedYear(year);
      if (typeof month === "number") {
        setSelectedMonth(month);
      }
      setActiveTab("records");
    },
    []
  );

  const isConfirmLoading =
    deleteRecordMutation.isPending || clearPeriodMutation.isPending;

  return (
    <div className="min-h-screen bg-[#f3f7fc] text-[#0f1f38]">
      <Header userEmail={userEmail} />

      <main className="print-container mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Print-Only Formal Financial Report Header */}
        <div className="print-only mb-4 border-b-2 border-[#0369a1] pb-3">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-lg font-bold text-[#0f1f38]">
                work calculator — รายงานสรุปชั่วโมงทำงานและรายได้
              </h1>
              <p className="mt-0.5 text-xs text-[#334b6b]">
                รอบรายงาน:{" "}
                <strong className="text-[#0369a1]">
                  {mode === "monthly" ? "ประจำเดือน" : "ประจำปี"} {periodLabel}
                </strong>
              </p>
            </div>
            <div className="text-right text-[11px] text-[#627894]">
              <p>ผู้ใช้งาน: {userEmail}</p>
              <p>วันที่พิมพ์: {formatThaiDateLong(todayIso)}</p>
            </div>
          </div>
        </div>

        {/* Period Switcher */}
        <PeriodSwitcher
          mode={mode}
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          currentYear={initialYear}
          currentMonth={initialMonth}
          availableYears={availableYears}
          onModeChange={setMode}
          onChangePeriod={handleChangePeriod}
          onJumpToCurrent={handleJumpToCurrent}
        />

        {/* Database Load Error Banner */}
        {(recordsQuery.isError || settingsQuery.isError) && (
          <div
            role="alert"
            className="no-print flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">
                  ไม่สามารถโหลดข้อมูลจากฐานข้อมูลได้
                </p>
                <p className="mt-0.5 text-xs text-rose-700">
                  กรุณาตรวจสอบว่าได้รันไฟล์{" "}
                  <code className="rounded bg-white px-1 py-0.5 text-rose-800">
                    supabase/migrations/001_init.sql
                  </code>{" "}
                  ใน Supabase SQL Editor แล้ว
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                recordsQuery.refetch();
                settingsQuery.refetch();
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <RefreshCw className="h-4 w-4" />
              <span>ลองโหลดใหม่</span>
            </button>
          </div>
        )}

        {/* 4 Summary Cards */}
        <SummaryCards
          mode={mode}
          summary={summary}
          isLoading={recordsQuery.isLoading}
        />

        {/* Main 2-Column Workspace (Desktop: 380px Left Form + Right Display Panel) */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Column: Default Settings + Work Record Form */}
          <div className="no-print flex w-full flex-col gap-6 lg:w-[380px] lg:shrink-0">
            <SettingsCard
              defaultRate={defaultRate}
              autoBreakDeduction={autoBreakDeduction}
              isLoading={settingsQuery.isLoading}
              isSaving={isSavingSettings}
              onUpdateSettings={scheduleUpdate}
            />

            <RecordFormCard
              key={
                editingRecord
                  ? `edit-${editingRecord.id}`
                  : `new-${mode}-${selectedYear}-${selectedMonth}`
              }
              mode={mode}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              todayIso={todayIso}
              defaultRate={defaultRate}
              autoBreakDeduction={autoBreakDeduction}
              editingRecord={editingRecord}
              isSubmitting={
                addRecordMutation.isPending || updateRecordMutation.isPending
              }
              onSubmitRecord={handleSubmitRecord}
              onCancelEdit={handleCancelEdit}
            />
          </div>

          {/* Right Column: 3-Tab Data Display */}
          <section className="min-w-0 flex-1 rounded-2xl border border-[#dde7f3] bg-white shadow-xs print:border-0 print:shadow-none">
            {/* Tab Navigation Bar */}
            <div className="no-print border-b border-[#dde7f3] px-4 pt-4 sm:px-6">
              <div
                className="flex gap-1 overflow-x-auto pb-px"
                role="tablist"
                aria-label="มุมมองแสดงผลข้อมูล"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "records"}
                  onClick={() => setActiveTab("records")}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition",
                    activeTab === "records"
                      ? "border-[#0369a1] text-[#0369a1]"
                      : "border-transparent text-[#627894] hover:border-[#dde7f3] hover:text-[#0f1f38]"
                  )}
                >
                  <ClipboardList className="h-4 w-4 shrink-0" />
                  <span>
                    {mode === "monthly"
                      ? "รายการบันทึกของเดือนนี้"
                      : "รายการบันทึกของปีนี้"}
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "history"}
                  onClick={() => setActiveTab("history")}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition",
                    activeTab === "history"
                      ? "border-[#0369a1] text-[#0369a1]"
                      : "border-transparent text-[#627894] hover:border-[#dde7f3] hover:text-[#0f1f38]"
                  )}
                >
                  <History className="h-4 w-4 shrink-0" />
                  <span>ประวัติย้อนหลัง (เดือน / ปี)</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "analytics"}
                  onClick={() => setActiveTab("analytics")}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition",
                    activeTab === "analytics"
                      ? "border-[#0369a1] text-[#0369a1]"
                      : "border-transparent text-[#627894] hover:border-[#dde7f3] hover:text-[#0f1f38]"
                  )}
                >
                  <BarChart3 className="h-4 w-4 shrink-0" />
                  <span>สถิติและการวิเคราะห์เชิงลึก</span>
                </button>
              </div>
            </div>

            {/* Tab Panel Body */}
            <div className="p-4 sm:p-6 print:p-0">
              {activeTab === "records" && (
                <RecordsTable
                  mode={mode}
                  periodLabel={periodLabel}
                  records={periodRecords}
                  summary={summary}
                  editingRecordId={editingRecord?.id ?? null}
                  isLoading={recordsQuery.isLoading}
                  onEdit={handleEditRecord}
                  onDelete={handleRequestDelete}
                  onExportCsv={handleExportCsv}
                  onPrint={handlePrint}
                  onClearPeriod={handleRequestClearPeriod}
                />
              )}

              {activeTab === "history" && (
                <HistoryTable
                  monthlyHistory={monthlyHistory}
                  yearlyHistory={yearlyHistory}
                  isLoading={recordsQuery.isLoading}
                  onSelectPeriod={handleSelectHistoryPeriod}
                />
              )}

              {activeTab === "analytics" && (
                <AnalyticsTab
                  mode={mode}
                  periodLabel={periodLabel}
                  analytics={analytics}
                  isLoading={recordsQuery.isLoading}
                />
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Custom Confirmation Modal (replaces window.confirm) */}
      <ConfirmModal
        isOpen={confirmState !== null}
        title={
          confirmState?.type === "clearPeriod"
            ? mode === "monthly"
              ? `ล้างรายการทั้งหมดของเดือน ${periodLabel}?`
              : `ล้างรายการทั้งหมดของ${periodLabel}?`
            : "ยืนยันการลบรายการวันทำงาน?"
        }
        description={
          confirmState?.type === "clearPeriod"
            ? `ระบบจะลบข้อมูลการทำงานจำนวน ${periodRecords.length.toLocaleString("th-TH")} รายการเฉพาะในช่วง ${periodLabel} เท่านั้น โดยไม่กระทบประวัติช่วงเวลาอื่น และไม่สามารถกู้คืนได้`
            : confirmState?.type === "delete"
              ? `คุณต้องการลบรายการทำงานวันที่ ${formatThaiDateLong(confirmState.record.work_date)} ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`
              : ""
        }
        confirmLabel={
          confirmState?.type === "clearPeriod"
            ? "ยืนยันล้างรายการ"
            : "ยืนยันลบรายการ"
        }
        cancelLabel="ยกเลิก"
        variant="danger"
        isLoading={isConfirmLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          if (!isConfirmLoading) setConfirmState(null);
        }}
      />
    </div>
  );
}
