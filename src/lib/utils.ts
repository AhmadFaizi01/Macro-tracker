import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function round(n: number, decimals = 0) {
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

export function formatCalories(n: number) {
  return Math.round(n).toLocaleString();
}

export function formatMacro(n: number) {
  return Math.round(n).toString();
}

export function pct(value: number, target: number) {
  if (target === 0) return 0;
  return Math.min(100, Math.round((value / target) * 100));
}

export function clampPct(n: number) {
  return Math.min(100, Math.max(0, n));
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function dateLabel(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
