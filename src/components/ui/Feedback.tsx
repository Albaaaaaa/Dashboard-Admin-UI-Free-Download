import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: FeedbackTone;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_META: Record<
  FeedbackTone,
  { icon: typeof Info; iconColor: string; surface: string; border: string }
> = {
  info: {
    icon: Info,
    iconColor: 'text-[#0F766E]',
    surface: 'bg-[#F3FAF8]',
    border: 'border-[#CBE7E2]',
  },
  success: {
    icon: CheckCircle2,
    iconColor: 'text-[#15803D]',
    surface: 'bg-[#F2FBF5]',
    border: 'border-[#CBEAD5]',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-[#C26D27]',
    surface: 'bg-[#FDF6EF]',
    border: 'border-[#F2D5B8]',
  },
  error: {
    icon: AlertCircle,
    iconColor: 'text-[#B91C1C]',
    surface: 'bg-[#FEF2F2]',
    border: 'border-[#F5C6C6]',
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const value = useMemo(() => ({ pushToast, dismissToast }), [pushToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((item) => {
          const meta = TONE_META[item.tone];
          const Icon = meta.icon;
          return (
            <div
              key={item.id}
              role="status"
              className="pointer-events-auto bg-white rounded-xl border border-[#E2E2DC] shadow-[0_8px_24px_rgba(20,25,26,0.12)] px-4 py-3 flex items-start gap-3"
            >
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${meta.iconColor}`} aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-[#14191A]">{item.title}</div>
                {item.description && (
                  <p className="text-[11.5px] text-[#5E6664] mt-0.5 leading-snug">
                    {item.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label={`Dismiss ${item.title}`}
                className="p-1 rounded-md text-[#787F7D] hover:text-[#14191A] hover:bg-[#F3F4F2] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      pushToast: () => {},
      dismissToast: () => {},
    };
  }
  return ctx;
}

export function AlertBanner({
  tone = 'info',
  title,
  description,
  onDismiss,
  action,
}: {
  tone?: FeedbackTone;
  title: string;
  description?: string;
  onDismiss?: () => void;
  action?: ReactNode;
}) {
  const meta = TONE_META[tone];
  const Icon = meta.icon;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 ${meta.surface} ${meta.border}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${meta.iconColor}`} aria-hidden="true" />
        <div className="min-w-0">
          <div className="text-xs font-bold text-[#14191A]">{title}</div>
          {description && (
            <p className="text-[11.5px] text-[#4B5452] mt-0.5 leading-relaxed">{description}</p>
          )}
          {action && <div className="mt-2">{action}</div>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={`Dismiss ${title}`}
          className="p-1 rounded-md text-[#666E6C] hover:text-[#14191A] hover:bg-white/60 cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-5">
        <p className="text-[13px] text-[#4B5452] leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F0F0EC]">
          <Button variant="secondary" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'accent'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function Tooltip({
  content,
  position = 'top',
  children,
}: {
  content: string;
  position?: 'top' | 'bottom';
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 px-2.5 py-1 rounded-md bg-[#14191A] text-white text-[11px] font-medium whitespace-nowrap shadow-md ${
            position === 'top' ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'
          }`}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export function SkeletonLine({ className = 'h-3 w-full' }: { className?: string }) {
  return <div className={`rounded-md bg-[#EAEAE5] animate-pulse ${className}`} aria-hidden="true" />;
}

export function SkeletonCard() {
  return (
    <div
      aria-label="Loading card placeholder"
      className="bg-white rounded-xl border border-[#E6E6E2] p-4 space-y-3"
    >
      <div className="flex items-center justify-between">
        <SkeletonLine className="h-3.5 w-28" />
        <SkeletonLine className="h-6 w-6 rounded-md" />
      </div>
      <SkeletonLine className="h-6 w-20" />
      <SkeletonLine className="h-2.5 w-full" />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#D8D8D2] bg-[#FAF9F7] px-6 py-8 text-center flex flex-col items-center justify-center">
      <div className="w-10 h-10 rounded-xl bg-white border border-[#E6E6E2] text-[#0F766E] flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-sm font-bold text-[#14191A]">{title}</h3>
      <p className="text-xs text-[#666E6C] max-w-xs mt-1 leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
