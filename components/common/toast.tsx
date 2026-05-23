'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, X, AlertCircle } from 'lucide-react';

import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info';

type Toast = {
  id: number;
  message: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  show: (message: string, variant?: ToastVariant) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 3500;

let toastId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = ++toastId;
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => remove(id), TOAST_DURATION_MS);
    },
    [remove],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {/* Stack en bas, safe-area iOS, accessible */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-[200] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ y: 80, opacity: 0, scale: 0.92 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              role="status"
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl',
                t.variant === 'success'
                  ? 'bg-success/15 border-success/30 text-success'
                  : t.variant === 'error'
                    ? 'bg-danger/15 border-danger/30 text-danger'
                    : 'bg-card/90 border-border/60 text-text-primary',
              )}
            >
              <span className="mt-0.5 shrink-0">
                {t.variant === 'success' ? (
                  <Check size={16} />
                ) : t.variant === 'error' ? (
                  <AlertCircle size={16} />
                ) : (
                  <Info size={16} />
                )}
              </span>
              <p className="flex-1 text-[13.5px] leading-snug">{t.message}</p>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className="hover:bg-foreground/10 -mt-1 -mr-1 shrink-0 rounded-full p-1 transition-colors"
                aria-label="Fermer"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Fallback silencieux si Provider absent (ex. avant hydratation)
    return (message: string, variant?: ToastVariant) => {
      console.warn('[toast]', variant ?? 'info', message);
    };
  }
  return ctx.show;
}
