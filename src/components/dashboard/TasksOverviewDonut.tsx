import { useState } from 'react';
import type { DashboardKpis } from '../../utils/dashboardMetrics';

interface TasksOverviewDonutProps {
  kpis: DashboardKpis;
  onSelectStatusFilter: (status: 'done' | 'in_progress' | 'todo') => void;
}

export function TasksOverviewDonut({
  kpis,
  onSelectStatusFilter,
}: TasksOverviewDonutProps) {
  const [hoveredKey, setHoveredKey] = useState<'completed' | 'inProgress' | 'todo' | null>(null);

  const total = Math.max(1, kpis.overviewTotal);
  const segments = [
    {
      key: 'completed' as const,
      label: 'Completed',
      count: kpis.overviewCompleted,
      color: '#0F766E',
      filterStatus: 'done' as const,
    },
    {
      key: 'inProgress' as const,
      label: 'In Progress',
      count: kpis.overviewInProgress,
      color: '#5BB5A9',
      filterStatus: 'in_progress' as const,
    },
    {
      key: 'todo' as const,
      label: 'To Do',
      count: kpis.overviewTodo,
      color: '#D6D8D4',
      filterStatus: 'todo' as const,
    },
  ];

  const size = 168;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const arcs = segments.map((seg) => {
    const fraction = seg.count / total;
    const dashLength = Math.max(0, fraction * circumference - 4);
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...seg,
      percentage: Math.round(fraction * 100),
      dashArray: `${dashLength} ${circumference}`,
      dashOffset,
    };
  });

  const hoveredSegment = arcs.find((a) => a.key === hoveredKey) ?? null;

  return (
    <section
      aria-label="Tasks Overview"
      className="bg-white rounded-xl border border-[#E6E6E2] p-5 flex flex-col justify-between"
    >
      <div className="mb-4">
        <h2 className="text-[15px] font-bold text-[#14191A]">Tasks Overview</h2>
        <p className="text-[11.5px] text-stone-400 mt-0.5">Completion split across active workspace</p>
      </div>

      {/* Horizontal Split: Donut left + Tabular breakdown right */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 flex-1 my-auto">
        <div className="relative w-[168px] h-[168px] flex items-center justify-center shrink-0">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            role="img"
            aria-label={`Tasks overview donut showing ${kpis.overviewTotal} total tasks`}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#F3F3F0"
              strokeWidth={strokeWidth}
            />
            {arcs.map((arc) => (
              <circle
                key={arc.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={arc.color}
                strokeWidth={hoveredKey === arc.key ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={arc.dashArray}
                strokeDashoffset={arc.dashOffset}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredKey(arc.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onClick={() => onSelectStatusFilter(arc.filterStatus)}
              />
            ))}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
            <span className="font-display text-[28px] font-extrabold text-[#14191A] leading-none tabular-nums">
              {hoveredSegment ? hoveredSegment.count : kpis.overviewTotal}
            </span>
            <span className="text-[11px] font-medium text-stone-400 mt-1">
              {hoveredSegment
                ? `${hoveredSegment.label} (${hoveredSegment.percentage}%)`
                : 'Total Tasks'}
            </span>
          </div>
        </div>

        {/* Right Side Legend */}
        <div className="flex-1 w-full space-y-2.5">
          {arcs.map((seg) => (
            <button
              key={seg.key}
              type="button"
              onMouseEnter={() => setHoveredKey(seg.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onClick={() => onSelectStatusFilter(seg.filterStatus)}
              className={`w-full flex items-center justify-between text-xs px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                hoveredKey === seg.key
                  ? 'bg-[#F5FAF9] border-[#0F766E]/30'
                  : 'bg-[#FAF9F7] border-transparent hover:border-[#E6E6E2]'
              }`}
            >
              <span className="flex items-center gap-2 text-stone-600 font-medium">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span>{seg.label}</span>
              </span>
              <span className="flex items-baseline gap-2 tabular-nums">
                <span className="font-bold text-[#14191A]">{seg.count}</span>
                <span className="text-[11px] text-stone-400 w-8 text-right">
                  {seg.percentage}%
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
