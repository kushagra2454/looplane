import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLoopLane();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-6 sm:right-6 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === 'success'
            ? 'bg-slate-900 text-white border-lime-400/50'
            : toast.tone === 'error'
              ? 'bg-red-950 text-red-50 border-red-400/50'
              : 'bg-indigo-950 text-white border-indigo-400/40';
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg text-sm ${toneClasses}`}
          >
            <Icon className="h-4 w-4 shrink-0 mt-0.5 text-lime-400" />
            <p className="flex-1 leading-snug">{toast.text}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
