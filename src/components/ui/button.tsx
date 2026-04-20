"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-[500] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none",
          {
            "bg-[var(--brand)] text-white hover:bg-[var(--purple-800)]": variant === "primary",
            "bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border)]": variant === "secondary",
            "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]": variant === "ghost",
            "border border-[var(--border)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]": variant === "outline",
            "bg-[var(--coral-600)] text-white hover:bg-[var(--coral-800)]": variant === "danger",
            "px-3 py-1.5 text-[13px]": size === "sm",
            "px-4 py-2 text-[14px]": size === "md",
            "px-5 py-2.5 text-[15px]": size === "lg",
            "w-8 h-8 p-0": size === "icon",
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
