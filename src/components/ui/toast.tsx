"use client";
import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const ToastProvider = ToastPrimitive.Provider;

export function ToastViewport({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>) {
  return (
    <ToastPrimitive.Viewport
      className={cn(
        "fixed bottom-20 left-1/2 -translate-x-1/2 z-[100] flex max-h-screen w-full max-w-sm flex-col gap-2 p-4 md:bottom-4",
        className
      )}
      {...props}
    />
  );
}

export function Toast({
  className,
  variant = "default",
  ...props
}: React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root> & { variant?: "default" | "success" | "error" }) {
  return (
    <ToastPrimitive.Root
      className={cn(
        "group relative flex items-start gap-3 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-card)] p-4 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-bottom-2 data-[state=open]:slide-in-from-bottom-2",
        variant === "success" && "border-[var(--teal-400)]",
        variant === "error" && "border-[var(--coral-600)]",
        className
      )}
      {...props}
    />
  );
}

export function ToastTitle({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>) {
  return <ToastPrimitive.Title className={cn("text-[14px] font-[500] text-[var(--text-primary)]", className)} {...props} />;
}

export function ToastDescription({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitive.Description>) {
  return <ToastPrimitive.Description className={cn("text-[13px] text-[var(--text-secondary)]", className)} {...props} />;
}

export function ToastClose({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitive.Close>) {
  return (
    <ToastPrimitive.Close
      className={cn("ml-auto shrink-0 rounded p-0.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors", className)}
      {...props}
    >
      <X size={14} />
    </ToastPrimitive.Close>
  );
}
