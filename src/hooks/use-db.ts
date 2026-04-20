"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDb } from "@/lib/db";
import { todayISO } from "@/lib/utils";
import type { CreateFood, CreateEntry, CreateWeightLog, CreateMeasurements, CreateExercise } from "@/lib/db/types";

const db = () => getDb();

/* ─── Foods ─── */
export function useFoods() {
  return useQuery({ queryKey: ["foods"], queryFn: () => db().foods.list() });
}

export function useFoodSearch(query: string) {
  return useQuery({
    queryKey: ["foods", "search", query],
    queryFn: () => (query.trim() ? db().foods.search(query) : db().foods.list()),
    staleTime: 0,
  });
}

export function useCreateFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateFood) => db().foods.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["foods"] }),
  });
}

export function useUpdateFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateFood> }) => db().foods.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["foods"] }),
  });
}

export function useDeleteFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => db().foods.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["foods"] }),
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => db().foods.toggleFavorite(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["foods"] }),
  });
}

/* ─── Entries ─── */
export function useEntriesByDate(date: string) {
  return useQuery({ queryKey: ["entries", date], queryFn: () => db().entries.listByDate(date) });
}

export function useEntriesByRange(start: string, end: string) {
  return useQuery({ queryKey: ["entries", "range", start, end], queryFn: () => db().entries.listByRange(start, end) });
}

export function useCreateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEntry) => db().entries.create(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["entries", vars.date] });
      qc.invalidateQueries({ queryKey: ["entries", "range"] });
      db().foods.incrementUsed(vars.foodId);
    },
  });
}

export function useUpdateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateEntry> }) => db().entries.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["entries"] }),
  });
}

export function useDeleteEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) => db().entries.delete(id),
    onSuccess: (_, { date }) => {
      qc.invalidateQueries({ queryKey: ["entries", date] });
      qc.invalidateQueries({ queryKey: ["entries", "range"] });
    },
  });
}

/* ─── Goals ─── */
export function useGoals() {
  return useQuery({ queryKey: ["goals"], queryFn: () => db().goals.get() });
}

export function useUpdateGoals() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<ReturnType<typeof getDb>["goals"]["update"]>[0]) => db().goals.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });
}

/* ─── Profile ─── */
export function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: () => db().profile.get() });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<ReturnType<typeof getDb>["profile"]["update"]>[0]) => db().profile.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

/* ─── Settings ─── */
export function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: () => db().settings.get() });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<ReturnType<typeof getDb>["settings"]["update"]>[0]) => db().settings.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
}

/* ─── Weight ─── */
export function useWeightLog() {
  return useQuery({ queryKey: ["weightLog"], queryFn: () => db().weightLog.list() });
}

export function useCreateWeightLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWeightLog) => db().weightLog.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["weightLog"] }),
  });
}

export function useDeleteWeightLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => db().weightLog.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["weightLog"] }),
  });
}

/* ─── Measurements ─── */
export function useMeasurements() {
  return useQuery({ queryKey: ["measurements"], queryFn: () => db().measurements.list() });
}

export function useCreateMeasurement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMeasurements) => db().measurements.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["measurements"] }),
  });
}

/* ─── Exercise ─── */
export function useExerciseByDate(date: string) {
  return useQuery({ queryKey: ["exercise", date], queryFn: () => db().exercise.listByDate(date) });
}

export function useCreateExercise() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExercise) => db().exercise.create(data),
    onSuccess: (_, { date }) => qc.invalidateQueries({ queryKey: ["exercise", date] }),
  });
}

/* ─── Recipes ─── */
export function useRecipes() {
  return useQuery({ queryKey: ["recipes"], queryFn: () => db().recipes.list() });
}

/* ─── Today's entries (convenience) ─── */
export function useTodayEntries() {
  return useEntriesByDate(todayISO());
}
