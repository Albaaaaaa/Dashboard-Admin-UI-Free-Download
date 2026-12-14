import { useRef, useState, type ReactNode } from 'react';
import { FileUp, Trash2 } from 'lucide-react';
import { buildSparklinePath, formatFileSize } from '../../utils/uiHelpers';

export type StatusTone = 'teal' | 'green' | 'amber' | 'red' | 'neutral';

const STATUS_TONE: Record<StatusTone, { dot: string; text: string }> = {
  teal: { dot: 'bg-[#0F766E]', text: 'text-[#0F766E]' },
  green: { dot: 'bg-[#15803D]', text: 'text-[#15803D]' },
  amber: { dot: 'bg-[#C26D27]', text: 'text-[#9A531C]' },
  red: { dot: 'bg-[#B91C1C]', text: 'text-[#B91C1C]' },
  neutral: { dot: 'bg-[#8E9593]', text: 'text-[#5E6664]' },
};

export function StatusIndicator({
  label,
  tone = 'teal',
}: {
  label: string;
  tone?: StatusTone;
}) {
  const style = STATUS_TONE[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${style.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function LinearProgress({
  label,
  value,
  tone = 'teal',
}: {
  label?: string;
  value: number;
  tone?: 'teal' | 'obsidian' | 'amber' | 'green';
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const barColor =
    tone === 'obsidian'
      ? 'bg-[#14191A]'
      : tone === 'amber'
        ? 'bg-[#C26D27]'
        : tone === 'green'
          ? 'bg-[#15803D]'
          : 'bg-[#0F766E]';

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#2E3534]">{label}</span>
          <span className="font-bold text-[#14191A] tabular-nums">{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
        className="w-full h-1.5 rounded-full bg-[#ECECE8] overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function CircularProgress({
  value,
  size = 56,
  strokeWidth = 5,
  label,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="inline-flex items-center gap-3">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#ECECE8"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#0F766E"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="absolute text-[11px] font-bold text-[#14191A] tabular-nums">
          {clamped}%
        </span>
      </div>
      {label && <span className="text-xs font-medium text-[#4B5452]">{label}</span>}
    </div>
  );
}

export function Sparkline({
  values,
  width = 104,
  height = 28,
  color = '#0F766E',
}: {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  const d = buildSparklinePath(values, width, height, 2);
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-hidden="true"
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MiniStatCard({
  label,
  value,
  delta,
  positive = true,
  trend,
}: {
  label: string;
  value: string;
  delta: string;
  positive?: boolean;
  trend: number[];
}) {
  return (
    <div className="bg-white rounded-xl border border-[#E6E6E2] p-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11.5px] font-medium text-[#666E6C] truncate">{label}</div>
        <div className="font-display text-xl font-bold text-[#14191A] tabular-nums mt-1">
          {value}
        </div>
        <div
          className={`text-[11px] font-semibold mt-1 tabular-nums ${
            positive ? 'text-[#0F766E]' : 'text-[#C26D27]'
          }`}
        >
          {delta}
        </div>
      </div>
      <Sparkline values={trend} color={positive ? '#0F766E' : '#C26D27'} />
    </div>
  );
}

export function KeyValueList({
  rows,
}: {
  rows: { key: string; value: ReactNode }[];
}) {
  return (
    <dl className="divide-y divide-[#F0F0EC] rounded-xl border border-[#E6E6E2] bg-white px-4">
      {rows.map((row) => (
        <div key={row.key} className="py-2.5 flex items-center justify-between gap-4 text-xs">
          <dt className="text-[#666E6C] font-medium">{row.key}</dt>
          <dd className="text-[#14191A] font-semibold text-right tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface TimelineEntry {
  id: string;
  title: string;
  detail: string;
  time: string;
  actor: string;
  tone?: StatusTone;
}

export function ActivityTimeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="space-y-4">
      {entries.map((entry, idx) => {
        const dot = STATUS_TONE[entry.tone ?? 'teal'].dot;
        return (
          <li key={entry.id} className="relative pl-5">
            {idx < entries.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-[4.5px] top-3 bottom-[-20px] w-px bg-[#E6E6E2]"
              />
            )}
            <span
              aria-hidden="true"
              className={`absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-white ${dot}`}
            />
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#14191A]">{entry.title}</span>
              <span className="text-[11px] text-[#8E9593] tabular-nums shrink-0">{entry.time}</span>
            </div>
            <p className="text-[11.5px] text-[#5E6664] mt-0.5">{entry.detail}</p>
            <span className="text-[11px] text-[#787F7D] block mt-0.5">By {entry.actor}</span>
          </li>
        );
      })}
    </ol>
  );
}

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
}

export function FileDropzone({
  files,
  onFilesChange,
  accept = '.pdf,.png,.jpg,.csv,.json',
}: {
  files: UploadedFileItem[];
  onFilesChange: (next: UploadedFileItem[]) => void;
  accept?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const appendFileList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const added: UploadedFileItem[] = Array.from(list).map((f) => ({
      id: `f_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      size: f.size,
    }));
    onFilesChange([...files, ...added]);
  };

  return (
    <div className="space-y-2.5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          appendFileList(e.dataTransfer.files);
        }}
        className={`rounded-xl border border-dashed p-5 text-center transition-colors ${
          dragging ? 'border-[#0F766E] bg-[#F3FAF8]' : 'border-[#D4D6D0] bg-[#FAF9F7]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={(e) => appendFileList(e.target.files)}
          className="hidden"
          aria-label="Upload files"
        />
        <FileUp className="w-5 h-5 text-[#0F766E] mx-auto mb-2" aria-hidden="true" />
        <p className="text-xs font-semibold text-[#14191A]">
          Drop workspace assets here or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-[#0F766E] underline hover:text-[#0D5E58] cursor-pointer"
          >
            browse files
          </button>
        </p>
        <p className="text-[11px] text-[#787F7D] mt-1">PDF, PNG, JPG, CSV, or JSON up to 25 MB</p>
      </div>

      {files.length > 0 && (
        <ul className="divide-y divide-[#F0F0EC] rounded-lg border border-[#E6E6E2] bg-white">
          {files.map((file) => (
            <li key={file.id} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="font-medium text-[#14191A] block truncate">{file.name}</span>
                <span className="text-[11px] text-[#787F7D] tabular-nums">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onFilesChange(files.filter((f) => f.id !== file.id))}
                aria-label={`Remove file ${file.name}`}
                className="p-1 rounded-md text-[#787F7D] hover:text-[#B91C1C] hover:bg-rose-50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Divider({ label }: { label?: string }) {
  if (!label) {
    return <hr className="border-t border-[#EAEAE5]" />;
  }
  return (
    <div className="flex items-center gap-3">
      <span className="flex-1 h-px bg-[#EAEAE5]" aria-hidden="true" />
      <span className="text-[11px] font-medium text-[#8E9593]">{label}</span>
      <span className="flex-1 h-px bg-[#EAEAE5]" aria-hidden="true" />
    </div>
  );
}
