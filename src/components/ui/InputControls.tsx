import { useId, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Copy, Minus, Plus, X } from 'lucide-react';

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  helperText,
  error,
  type = 'text',
  leftIcon,
  clearable = false,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  error?: string;
  type?: string;
  leftIcon?: ReactNode;
  clearable?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-[#2E3534]">
        {label}
      </label>
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 text-[#787F7D] pointer-events-none">{leftIcon}</span>
        )}
        <input
          id={id}
          type={type}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className={`w-full h-9 rounded-lg bg-white border text-[13px] text-[#14191A] placeholder:text-[#9CA3A0] transition-colors focus:outline-none disabled:bg-[#F4F5F3] disabled:text-[#8E9593] ${
            leftIcon ? 'pl-9' : 'pl-3'
          } ${clearable && value ? 'pr-8' : 'pr-3'} ${
            error
              ? 'border-[#C2410C] focus:border-[#C2410C]'
              : 'border-[#E2E2DC] hover:border-[#CBCBC4] focus:border-[#0F766E]'
          }`}
        />
        {clearable && value && !disabled && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
            className="absolute right-2 p-1 rounded-md text-[#787F7D] hover:text-[#14191A] hover:bg-[#F1F1EE] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {error ? (
        <p className="text-[11px] font-medium text-[#B91C1C]">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-[#787F7D]">{helperText}</p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  helperText,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  helperText?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-[#2E3534]">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-9 appearance-none pl-3 pr-9 rounded-lg bg-white border border-[#E2E2DC] hover:border-[#CBCBC4] focus:border-[#0F766E] focus:outline-none text-[13px] text-[#14191A] cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-3.5 h-3.5 text-[#787F7D] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
      </div>
      {helperText && <p className="text-[11px] text-[#787F7D]">{helperText}</p>}
    </div>
  );
}

export function TextareaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-[#2E3534]">
          {label}
        </label>
        {maxLength && (
          <span className="text-[11px] text-[#787F7D] tabular-nums">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={id}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-3 rounded-lg bg-white border border-[#E2E2DC] hover:border-[#CBCBC4] focus:border-[#0F766E] focus:outline-none text-[13px] text-[#14191A] placeholder:text-[#9CA3A0] resize-none"
      />
    </div>
  );
}

export function SwitchToggle({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-[#14191A]">{label}</div>
        {description && <p className="text-[11.5px] text-[#787F7D] mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/40 disabled:opacity-50 ${
          checked ? 'bg-[#0F766E]' : 'bg-[#D6D8D3]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );
}

export function CheckboxField({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex items-start gap-2.5 cursor-pointer select-none">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 rounded border-[#CBCBC4] accent-[#0F766E] cursor-pointer"
      />
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-[#1E2425]">{label}</span>
        {description && <span className="block text-[11px] text-[#787F7D]">{description}</span>}
      </span>
    </label>
  );
}

export function RadioGroup<T extends string>({
  label,
  name,
  value,
  onChange,
  options,
}: {
  label: string;
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; hint?: string }[];
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold text-[#2E3534] mb-1.5">{label}</legend>
      <div className="space-y-2">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'border-[#0F766E] bg-[#F3FAF8]'
                  : 'border-[#E6E6E2] bg-white hover:bg-[#F7F7F5]'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={active}
                onChange={() => onChange(opt.value)}
                className="mt-0.5 accent-[#0F766E] cursor-pointer"
              />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-[#14191A]">{opt.label}</span>
                {opt.hint && <span className="block text-[11px] text-[#787F7D]">{opt.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SliderField({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '%',
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#2E3534]">
          {label}
        </label>
        <span className="text-xs font-bold text-[#0F766E] tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#0F766E] cursor-pointer"
      />
    </div>
  );
}

export function NumberStepper({
  label,
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-semibold text-[#2E3534]">{label}</span>
      <div className="inline-flex items-center rounded-lg border border-[#E2E2DC] bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="w-8 h-8 flex items-center justify-center text-[#4B5452] hover:bg-[#F4F5F3] disabled:opacity-40 cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-10 text-center text-xs font-bold text-[#14191A] tabular-nums select-none">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="w-8 h-8 flex items-center justify-center text-[#4B5452] hover:bg-[#F4F5F3] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function CopyField({
  label,
  value,
  onCopied,
}: {
  label: string;
  value: string;
  onCopied?: (copiedValue: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(value);
    } catch {
      // Clipboard API may be unavailable in restricted iframes
    }
    setCopied(true);
    onCopied?.(value);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-[#2E3534]">{label}</span>
      <div className="flex items-center gap-2 p-1.5 pl-3 rounded-lg bg-[#F7F7F5] border border-[#E6E6E2]">
        <code className="flex-1 text-xs font-mono text-[#1E2425] truncate">{value}</code>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E2E2DC] hover:border-[#0F766E]/40 text-[11px] font-semibold text-[#14191A] hover:text-[#0F766E] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[#0F766E]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function TagInput({
  label,
  tags,
  onChange,
  placeholder = 'Add keyword and press Enter...',
}: {
  label: string;
  tags: string[];
  onChange: (nextTags: string[]) => void;
  placeholder?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState('');

  const addTag = () => {
    const clean = draft.trim();
    if (!clean || tags.includes(clean)) {
      setDraft('');
      return;
    }
    onChange([...tags, clean]);
    setDraft('');
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-[#2E3534]">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg bg-white border border-[#E2E2DC] focus-within:border-[#0F766E]">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md bg-[#F3F4F2] border border-[#E4E4DF] text-xs font-medium text-[#1E2425]"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              aria-label={`Remove tag ${tag}`}
              className="p-0.5 rounded text-[#787F7D] hover:text-[#14191A] hover:bg-[#E4E4DF] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            } else if (e.key === 'Backspace' && !draft && tags.length > 0) {
              onChange(tags.slice(0, -1));
            }
          }}
          placeholder={placeholder}
          className="flex-1 min-w-[140px] h-7 px-1 text-xs text-[#14191A] placeholder:text-[#9CA3A0] focus:outline-none bg-transparent"
        />
      </div>
    </div>
  );
}
