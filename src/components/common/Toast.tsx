import { useCallback, useEffect, useState } from "react";

export type ToastType = "success" | "error" | "loading";

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "success", duration = 3500) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, type, message }]);

      if (type !== "loading" && duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  return { toasts, showToast, dismissToast };
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && toasts.length > 0) {
        onDismiss(toasts[toasts.length - 1].id);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [toasts, onDismiss]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-5 top-5 z-[100] flex w-[min(360px,calc(100vw-40px))] flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const styleByType =
          toast.type === "success"
            ? "border-[#1A3C34]/25 bg-[#1A3C34] text-white"
            : toast.type === "error"
              ? "border-[#991B1B]/25 bg-[#991B1B] text-white"
              : "border-black/15 bg-[#F9F5F0] text-[#1f1a1c]";

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start justify-between gap-3 border px-4 py-3 text-xs leading-5 shadow-lg transition-all ${styleByType}`}
          >
            <div className="flex items-start gap-2.5">
              {toast.type === "loading" && (
                <span className="mt-0.5 inline-block size-3.5 shrink-0 animate-spin rounded-full border-2 border-[#6B1D2F] border-t-transparent" />
              )}
              {toast.type === "success" && (
                <span className="mt-0.5 shrink-0 font-bold">&#10003;</span>
              )}
              {toast.type === "error" && (
                <span className="mt-0.5 shrink-0 font-bold">!</span>
              )}
              <span>{toast.message}</span>
            </div>

            {toast.type !== "loading" && (
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => onDismiss(toast.id)}
                className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
              >
                &times;
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}