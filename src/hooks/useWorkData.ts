"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { padTwo } from "@/lib/calculations";
import type {
  PeriodMode,
  UserSettings,
  UserSettingsInput,
  WorkRecord,
  WorkRecordPayload,
} from "@/types/work";

export const workQueryKeys = {
  settings: (userId: string) => ["user_settings", userId] as const,
  records: (userId: string) => ["work_records", userId] as const,
};

function normalizeSettingsRow(
  row: Record<string, unknown> | null,
  userId: string
): UserSettings {
  if (!row) {
    return {
      user_id: userId,
      default_rate: 100,
      auto_break_deduction: true,
      updated_at: new Date().toISOString(),
    };
  }
  return {
    user_id: String(row.user_id ?? userId),
    default_rate: Number(row.default_rate ?? 100),
    auto_break_deduction: Boolean(row.auto_break_deduction ?? true),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function normalizeWorkRecordRow(row: Record<string, unknown>): WorkRecord {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    work_date: String(row.work_date),
    time_in: String(row.time_in),
    time_out: String(row.time_out),
    hourly_rate: Number(row.hourly_rate ?? 0),
    is_custom_rate: Boolean(row.is_custom_rate ?? false),
    decimal_hours: Number(row.decimal_hours ?? 0),
    ot_hours: Number(row.ot_hours ?? 0),
    total_hours_for_pay: Number(row.total_hours_for_pay ?? 0),
    extra_pay: Number(row.extra_pay ?? 0),
    earnings: Number(row.earnings ?? 0),
    break_deducted: Boolean(row.break_deducted ?? false),
    note: typeof row.note === "string" ? row.note : "",
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function sortWorkRecords(records: WorkRecord[]): WorkRecord[] {
  return [...records].sort((a, b) => {
    if (a.work_date !== b.work_date) {
      return b.work_date.localeCompare(a.work_date);
    }
    if (a.time_in !== b.time_in) {
      return b.time_in.localeCompare(a.time_in);
    }
    return b.created_at.localeCompare(a.created_at);
  });
}

function getPeriodDateBounds(
  mode: PeriodMode,
  year: number,
  month: number
): { startDate: string; endDate: string } {
  if (mode === "yearly") {
    return {
      startDate: `${year}-01-01`,
      endDate: `${year}-12-31`,
    };
  }
  const lastDay = new Date(year, month, 0).getDate();
  return {
    startDate: `${year}-${padTwo(month)}-01`,
    endDate: `${year}-${padTwo(month)}-${padTwo(lastDay)}`,
  };
}

export function useUserSettings(userId: string) {
  return useQuery<UserSettings>({
    queryKey: workQueryKeys.settings(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("user_settings")
        .select("user_id, default_rate, auto_break_deduction, updated_at")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      return normalizeSettingsRow(
        data as Record<string, unknown> | null,
        userId
      );
    },
  });
}

export function useDebouncedUpdateSettings(userId: string) {
  const queryClient = useQueryClient();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rollbackSnapshotRef = useRef<UserSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const mutation = useMutation({
    mutationFn: async (input: UserSettingsInput) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("user_settings")
        .upsert(
          {
            user_id: userId,
            default_rate: Number(input.default_rate.toFixed(2)),
            auto_break_deduction: input.auto_break_deduction,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        )
        .select("user_id, default_rate, auto_break_deduction, updated_at")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return normalizeSettingsRow(data as Record<string, unknown>, userId);
    },
    onSuccess: (saved) => {
      rollbackSnapshotRef.current = null;
      queryClient.setQueryData(workQueryKeys.settings(userId), saved);
      setIsSaving(false);
    },
    onError: (error) => {
      if (rollbackSnapshotRef.current) {
        queryClient.setQueryData(
          workQueryKeys.settings(userId),
          rollbackSnapshotRef.current
        );
        rollbackSnapshotRef.current = null;
      }
      setIsSaving(false);
      toast.error(
        `ไม่สามารถบันทึกการตั้งค่าได้: ${error instanceof Error ? error.message : "เกิดข้อผิดพลาด"}`
      );
    },
  });

  const scheduleUpdate = useCallback(
    (nextValues: UserSettingsInput) => {
      const queryKey = workQueryKeys.settings(userId);
      const current = queryClient.getQueryData<UserSettings>(queryKey);

      if (!rollbackSnapshotRef.current && current) {
        rollbackSnapshotRef.current = current;
      }

      // Immediately update cache for zero-lag live previews
      queryClient.setQueryData<UserSettings>(queryKey, {
        user_id: userId,
        default_rate: nextValues.default_rate,
        auto_break_deduction: nextValues.auto_break_deduction,
        updated_at: new Date().toISOString(),
      });

      setIsSaving(true);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        mutation.mutate(nextValues);
      }, 500);
    },
    [mutation, queryClient, userId]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    scheduleUpdate,
    isSaving: isSaving || mutation.isPending,
  };
}

export function useWorkRecords(userId: string) {
  return useQuery<WorkRecord[]>({
    queryKey: workQueryKeys.records(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("work_records")
        .select("*")
        .eq("user_id", userId)
        .order("work_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      return sortWorkRecords(
        (data ?? []).map((row) =>
          normalizeWorkRecordRow(row as Record<string, unknown>)
        )
      );
    },
  });
}

export function useAddWorkRecord(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: WorkRecordPayload) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("work_records")
        .insert({
          user_id: userId,
          ...payload,
        })
        .select("*")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return normalizeWorkRecordRow(data as Record<string, unknown>);
    },
    onMutate: async (payload) => {
      const queryKey = workQueryKeys.records(userId);
      await queryClient.cancelQueries({ queryKey });

      const previousRecords =
        queryClient.getQueryData<WorkRecord[]>(queryKey) ?? [];

      const nowIso = new Date().toISOString();
      const optimisticId = `optimistic-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;

      const optimisticRecord: WorkRecord = {
        id: optimisticId,
        user_id: userId,
        ...payload,
        created_at: nowIso,
        updated_at: nowIso,
      };

      queryClient.setQueryData<WorkRecord[]>(
        queryKey,
        sortWorkRecords([optimisticRecord, ...previousRecords])
      );

      return { previousRecords, optimisticId };
    },
    onSuccess: (createdRecord, _variables, context) => {
      const queryKey = workQueryKeys.records(userId);
      queryClient.setQueryData<WorkRecord[]>(queryKey, (current = []) =>
        sortWorkRecords(
          current.map((item) =>
            item.id === context?.optimisticId ? createdRecord : item
          )
        )
      );
      toast.success("บันทึกข้อมูลวันทำงานเรียบร้อยแล้ว");
    },
    onError: (error, _variables, context) => {
      if (context?.previousRecords) {
        queryClient.setQueryData(
          workQueryKeys.records(userId),
          context.previousRecords
        );
      }
      toast.error(
        `ไม่สามารถบันทึกข้อมูลได้: ${error instanceof Error ? error.message : "เกิดข้อผิดพลาด"}`
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: workQueryKeys.records(userId),
      });
    },
  });
}

export function useUpdateWorkRecord(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; payload: WorkRecordPayload }) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("work_records")
        .update({
          ...params.payload,
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.id)
        .eq("user_id", userId)
        .select("*")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return normalizeWorkRecordRow(data as Record<string, unknown>);
    },
    onMutate: async ({ id, payload }) => {
      const queryKey = workQueryKeys.records(userId);
      await queryClient.cancelQueries({ queryKey });

      const previousRecords =
        queryClient.getQueryData<WorkRecord[]>(queryKey) ?? [];

      queryClient.setQueryData<WorkRecord[]>(
        queryKey,
        sortWorkRecords(
          previousRecords.map((record) =>
            record.id === id
              ? {
                  ...record,
                  ...payload,
                  updated_at: new Date().toISOString(),
                }
              : record
          )
        )
      );

      return { previousRecords };
    },
    onSuccess: (updatedRecord) => {
      const queryKey = workQueryKeys.records(userId);
      queryClient.setQueryData<WorkRecord[]>(queryKey, (current = []) =>
        sortWorkRecords(
          current.map((record) =>
            record.id === updatedRecord.id ? updatedRecord : record
          )
        )
      );
      toast.success("อัปเดตข้อมูลวันทำงานเรียบร้อยแล้ว");
    },
    onError: (error, _variables, context) => {
      if (context?.previousRecords) {
        queryClient.setQueryData(
          workQueryKeys.records(userId),
          context.previousRecords
        );
      }
      toast.error(
        `ไม่สามารถแก้ไขข้อมูลได้: ${error instanceof Error ? error.message : "เกิดข้อผิดพลาด"}`
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: workQueryKeys.records(userId),
      });
    },
  });
}

export function useDeleteWorkRecord(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("work_records")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (error) {
        throw new Error(error.message);
      }

      return id;
    },
    onMutate: async (id) => {
      const queryKey = workQueryKeys.records(userId);
      await queryClient.cancelQueries({ queryKey });

      const previousRecords =
        queryClient.getQueryData<WorkRecord[]>(queryKey) ?? [];

      queryClient.setQueryData<WorkRecord[]>(
        queryKey,
        previousRecords.filter((record) => record.id !== id)
      );

      return { previousRecords };
    },
    onSuccess: () => {
      toast.success("ลบรายการทำงานเรียบร้อยแล้ว");
    },
    onError: (error, _variables, context) => {
      if (context?.previousRecords) {
        queryClient.setQueryData(
          workQueryKeys.records(userId),
          context.previousRecords
        );
      }
      toast.error(
        `ไม่สามารถลบรายการได้: ${error instanceof Error ? error.message : "เกิดข้อผิดพลาด"}`
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: workQueryKeys.records(userId),
      });
    },
  });
}

export function useClearPeriodRecords(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      mode: PeriodMode;
      year: number;
      month: number;
    }) => {
      const { startDate, endDate } = getPeriodDateBounds(
        params.mode,
        params.year,
        params.month
      );
      const supabase = createClient();
      const { error } = await supabase
        .from("work_records")
        .delete()
        .eq("user_id", userId)
        .gte("work_date", startDate)
        .lte("work_date", endDate);

      if (error) {
        throw new Error(error.message);
      }

      return params;
    },
    onMutate: async (params) => {
      const queryKey = workQueryKeys.records(userId);
      await queryClient.cancelQueries({ queryKey });

      const previousRecords =
        queryClient.getQueryData<WorkRecord[]>(queryKey) ?? [];
      const { startDate, endDate } = getPeriodDateBounds(
        params.mode,
        params.year,
        params.month
      );

      queryClient.setQueryData<WorkRecord[]>(
        queryKey,
        previousRecords.filter(
          (record) =>
            record.work_date < startDate || record.work_date > endDate
        )
      );

      return { previousRecords };
    },
    onSuccess: (_data, variables) => {
      toast.success(
        variables.mode === "monthly"
          ? "ล้างรายการทั้งหมดของเดือนที่เลือกเรียบร้อยแล้ว"
          : "ล้างรายการทั้งหมดของปีที่เลือกเรียบร้อยแล้ว"
      );
    },
    onError: (error, _variables, context) => {
      if (context?.previousRecords) {
        queryClient.setQueryData(
          workQueryKeys.records(userId),
          context.previousRecords
        );
      }
      toast.error(
        `ไม่สามารถล้างรายการได้: ${error instanceof Error ? error.message : "เกิดข้อผิดพลาด"}`
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: workQueryKeys.records(userId),
      });
    },
  });
}
