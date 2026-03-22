import { useEffect, useState } from 'react';
import type { Toast as ToastType } from '../../types';
import clsx from 'clsx';

interface ToastProps {
  toast: ToastType;
  onRemove: (id: string) => void;
}

export function Toast({ toast, onRemove }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger animation
    const show = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(show);
  }, []);

  const iconMap = {
    success: '✓',
    error:   '✕',
    warning: '⚠',
  };

  const colorMap = {
    success: 'border-savings text-savings',
    error:   'border-danger text-danger',
    warning: 'border-wants text-wants',
  };

  const bgMap = {
    success: 'bg-savings/10',
    error:   'bg-danger/10',
    warning: 'bg-wants/10',
  };

  return (
    <div
      className={clsx(
        'flex items-start gap-3 p-4 rounded-xl border backdrop-blur-sm',
        'shadow-lg min-w-[280px] max-w-[360px]',
        'transition-all duration-300',
        bgMap[toast.type],
        colorMap[toast.type],
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      )}
      onClick={() => onRemove(toast.id)}
    >
      <span className="text-lg font-bold shrink-0 mt-0.5">
        {iconMap[toast.type]}
      </span>
      <p className="text-sm font-medium text-white leading-snug flex-1">
        {toast.message}
      </p>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-muted hover:text-white transition-colors shrink-0 text-xs ml-1"
      >
        ✕
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
}
