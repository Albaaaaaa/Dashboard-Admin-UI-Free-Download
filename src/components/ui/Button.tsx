import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#14191A] text-white hover:bg-[#252D2F] border border-transparent shadow-[0_1px_2px_rgba(20,25,26,0.08)]',
  accent:
    'bg-[#0F766E] text-white hover:bg-[#0D5E58] border border-transparent shadow-[0_1px_2px_rgba(15,118,110,0.16)]',
  secondary:
    'bg-white text-[#1E2425] hover:bg-[#F4F5F3] border border-[#E2E2DC] shadow-[0_1px_2px_rgba(20,25,26,0.02)]',
  ghost: 'bg-transparent text-[#4B5452] hover:bg-[#F1F1EE] hover:text-[#14191A] border border-transparent',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent shadow-[0_1px_2px_rgba(185,28,28,0.14)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-4 text-xs font-semibold gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm font-semibold gap-2 rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/40 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'secondary' | 'ghost' | 'accent' | 'danger';
  size?: 'sm' | 'md';
  children: ReactNode;
}

const ICON_VARIANT: Record<NonNullable<IconButtonProps['variant']>, string> = {
  secondary: 'bg-white border border-[#E2E2DC] text-[#333B3A] hover:bg-[#F4F5F3]',
  ghost: 'bg-transparent border border-transparent text-[#5E6664] hover:bg-[#F1F1EE] hover:text-[#14191A]',
  accent: 'bg-[#E9F5F3] border border-[#CBE7E2] text-[#0F766E] hover:bg-[#DCF0EC]',
  danger: 'bg-transparent border border-transparent text-[#B91C1C] hover:bg-rose-50',
};

export function IconButton({
  label,
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/40 disabled:opacity-50 disabled:cursor-not-allowed ${
        size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'
      } ${ICON_VARIANT[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface ButtonGroupOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export function ButtonGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'Options',
}: {
  options: ButtonGroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center p-1 rounded-lg bg-[#F1F1EE] border border-[#E6E6E2]"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-[#14191A] shadow-[0_1px_2px_rgba(20,25,26,0.08)]'
                : 'text-[#5E6664] hover:text-[#14191A]'
            }`}
          >
            {opt.icon && <span className="shrink-0">{opt.icon}</span>}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
