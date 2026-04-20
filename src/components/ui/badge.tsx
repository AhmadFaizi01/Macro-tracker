import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-[500]",
        {
          "bg-[var(--bg-subtle)] text-[var(--text-secondary)]": variant === "default",
          "bg-[var(--teal-100)] text-[var(--teal-800)]": variant === "success",
          "bg-[var(--amber-100)] text-[var(--amber-800)]": variant === "warning",
          "bg-[var(--coral-100)] text-[var(--coral-800)]": variant === "error",
          "bg-[var(--blue-100)] text-[var(--blue-800)]": variant === "info",
        },
        className
      )}
      {...props}
    />
  );
}
