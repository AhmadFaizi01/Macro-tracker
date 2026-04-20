"use client";
import { useEffect } from "react";
import { useToasts } from "@/hooks/use-toast";
import {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
} from "@/components/ui/toast";

export function ToastRegion() {
  const { items, subscribe } = useToasts();

  useEffect(() => {
    return subscribe();
  }, [subscribe]);

  return (
    <ToastProvider>
      {items.map((t) => (
        <Toast key={t.id} variant={t.variant} open>
          <div className="flex-1">
            <ToastTitle>{t.title}</ToastTitle>
            {t.description && <ToastDescription>{t.description}</ToastDescription>}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
