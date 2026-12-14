import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  MoreHorizontal,
  Search,
  X,
} from 'lucide-react';
import { computePagination } from '../../utils/uiHelpers';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && (
              <ChevronRight className="w-3.5 h-3.5 text-[#A1A8A6]" aria-hidden="true" />
            )}
            {isLast || !item.onClick ? (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={isLast ? 'font-semibold text-[#14191A]' : 'text-[#666E6C]'}
              >
                {item.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={item.onClick}
                className="text-[#666E6C] hover:text-[#0F766E] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  variant = 'underline',
}: {
  tabs: TabOption<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'segmented';
}) {
  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F1EE] border border-[#E6E6E2] max-w-full overflow-x-auto"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-[#14191A] shadow-[0_1px_2px_rgba(20,25,26,0.08)]'
                  : 'text-[#5E6664] hover:text-[#14191A]'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="text-[11px] text-[#787F7D] tabular-nums">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className="flex items-center gap-5 border-b border-[#E6E6E2] overflow-x-auto"
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`relative pb-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
              active ? 'text-[#0F766E]' : 'text-[#666E6C] hover:text-[#14191A]'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="text-[11px] text-[#8E9593] tabular-nums">{tab.count}</span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#0F766E] rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const slice = computePagination(currentPage, totalItems, pageSize);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="text-xs text-[#666E6C] tabular-nums">
        Showing <span className="font-semibold text-[#14191A]">{slice.startIndex}</span>–
        <span className="font-semibold text-[#14191A]">{slice.endIndex}</span> of{' '}
        <span className="font-semibold text-[#14191A]">{totalItems}</span> records
      </div>
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(slice.page - 1)}
          disabled={slice.page <= 1}
          aria-label="Previous page"
          className="w-8 h-8 rounded-lg border border-[#E2E2DC] bg-white hover:bg-[#F4F5F3] disabled:opacity-40 flex items-center justify-center text-[#333B3A] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {slice.pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`el-${idx}`}
              className="w-8 h-8 flex items-center justify-center text-xs text-[#8E9593]"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === slice.page ? 'page' : undefined}
              className={`w-8 h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                entry === slice.page
                  ? 'bg-[#14191A] text-white'
                  : 'border border-[#E2E2DC] bg-white text-[#333B3A] hover:bg-[#F4F5F3]'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(slice.page + 1)}
          disabled={slice.page >= slice.totalPages}
          aria-label="Next page"
          className="w-8 h-8 rounded-lg border border-[#E2E2DC] bg-white hover:bg-[#F4F5F3] disabled:opacity-40 flex items-center justify-center text-[#333B3A] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  destructive?: boolean;
  onSelect: () => void;
}

export function DropdownMenu({
  label = 'Actions',
  items,
  trigger,
}: {
  label?: string;
  items: DropdownMenuItem[];
  trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-[#E2E2DC] hover:bg-[#F4F5F3] text-xs font-semibold text-[#1E2425] cursor-pointer whitespace-nowrap"
      >
        {trigger ?? (
          <>
            <span>{label}</span>
            <MoreHorizontal className="w-3.5 h-3.5 text-[#787F7D]" />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+6px)] min-w-[180px] bg-white rounded-xl border border-[#E6E6E2] shadow-lg p-1.5 z-40"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                item.onSelect();
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                item.destructive
                  ? 'text-[#B91C1C] hover:bg-rose-50'
                  : 'text-[#2E3534] hover:bg-[#F4F5F3]'
              }`}
            >
              {item.icon && <span className="shrink-0 opacity-75">{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  meta?: string;
  content: string;
}

export function Accordion({
  items,
  defaultOpenId,
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[#EAEAE5] rounded-xl border border-[#E6E6E2] bg-white overflow-hidden">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF9F7] transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[#14191A] block truncate">
                  {item.title}
                </span>
                {item.meta && (
                  <span className="text-[11px] text-[#787F7D] block mt-0.5">{item.meta}</span>
                )}
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#787F7D] shrink-0 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-3.5 text-xs text-[#4B5452] leading-relaxed">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Stepper({
  steps,
  activeStep,
  onSelectStep,
}: {
  steps: { id: string; title: string; subtitle?: string }[];
  activeStep: number;
  onSelectStep?: (index: number) => void;
}) {
  return (
    <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {steps.map((step, index) => {
        const completed = index < activeStep;
        const current = index === activeStep;
        return (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onSelectStep?.(index)}
              aria-current={current ? 'step' : undefined}
              className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                current
                  ? 'border-[#0F766E] bg-[#F3FAF8]'
                  : completed
                    ? 'border-[#E6E6E2] bg-white hover:bg-[#FAF9F7]'
                    : 'border-[#ECECE7] bg-[#FAF9F7] hover:bg-white'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 tabular-nums ${
                  completed
                    ? 'bg-[#0F766E] text-white'
                    : current
                      ? 'bg-[#14191A] text-white'
                      : 'bg-[#E6E6E2] text-[#5E6664]'
                }`}
              >
                {completed ? <Check className="w-3.5 h-3.5" /> : index + 1}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#14191A] truncate">{step.title}</div>
                {step.subtitle && (
                  <div className="text-[11px] text-[#787F7D] truncate mt-0.5">{step.subtitle}</div>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function Drawer({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full border-l border-[#E6E6E2] shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-[#EAEAE5] flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#14191A]">{title}</h2>
            {subtitle && <p className="text-xs text-[#666E6C] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="p-1.5 rounded-lg text-[#787F7D] hover:text-[#14191A] hover:bg-[#F3F4F2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon?: ReactNode;
  onRun: () => void;
}

export function CommandPalette({
  open,
  onClose,
  commands,
}: {
  open: boolean;
  onClose: () => void;
  commands: CommandItem[];
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint && c.hint.toLowerCase().includes(q))
    );
  }, [commands, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-start justify-center pt-[12vh] bg-stone-950/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white rounded-xl border border-[#E6E6E2] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-[#EAEAE5]">
          <Search className="w-4 h-4 text-[#787F7D] shrink-0" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or jump to a section..."
            aria-label="Search commands"
            className="flex-1 text-sm text-[#14191A] placeholder:text-[#9CA3A0] focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="text-[11px] font-medium text-[#787F7D] hover:text-[#14191A] px-1.5 py-0.5 rounded border border-[#E6E6E2] cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#787F7D]">
              No commands match &ldquo;{query}&rdquo;
            </div>
          ) : (
            grouped.map(([groupName, groupItems]) => (
              <div key={groupName} className="mb-2 last:mb-0">
                <div className="px-2.5 py-1 text-[11px] font-semibold text-[#8E9593]">
                  {groupName}
                </div>
                {groupItems.map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => {
                      cmd.onRun();
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left hover:bg-[#F4F5F3] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span className="text-[#5E6664] shrink-0">
                        {cmd.icon ?? <Command className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-xs font-semibold text-[#14191A] truncate">
                        {cmd.label}
                      </span>
                    </span>
                    {cmd.hint && (
                      <span className="text-[11px] text-[#8E9593] shrink-0">{cmd.hint}</span>
                    )}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
