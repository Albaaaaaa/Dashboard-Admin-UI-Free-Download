import { useState } from 'react';
import { ACTIVITY_SERIES } from '../../data/seedData';
import type { ActivityRangeKey } from '../../types/dashboard';

export function TasksActivityChart() {
  const [range, setRange] = useState<ActivityRangeKey>('7d');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const data = ACTIVITY_SERIES[range];
  const yTicks = [0, 10, 20, 30, 40];
  const maxVal = 40;

  return (
    <section
      aria-label="Tasks Activity"
      className="bg-white rounded-xl border border-[#E6E6E2] p-5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-bold text-[#14191A]">Tasks Activity</h2>
          <p className="text-[11.5px] text-stone-400 mt-0.5">Daily throughput across stages</p>
        </div>
        <select
          aria-label="Tasks activity timeframe"
          value={range}
          onChange={(e) => setRange(e.target.value as ActivityRangeKey)}
          className="h-8 px-2.5 rounded-lg border border-[#E6E6E2] bg-[#FAF9F7] text-xs font-medium text-stone-600 focus:border-[#0F766E] focus:outline-none cursor-pointer"
        >
          <option value="7d">Last 7 days</option>
          <option value="14d">Last 14 days</option>
          <option value="30d">Last 30 days</option>
        </select>
      </div>

      {/* Stacked Bar Chart */}
      <div className="relative flex-1 min-h-[195px] flex flex-col justify-end pt-3">
        <div className="relative h-[175px] flex items-end">
          {/* Y-axis ticks & horizontal gridlines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {[...yTicks].reverse().map((tick) => (
              <div key={tick} className="flex items-center gap-3 w-full">
                <span className="w-6 text-right text-[11px] font-medium text-stone-400 tabular-nums">
                  {tick}
                </span>
                <div className="flex-1 border-b border-dashed border-stone-200/80" />
              </div>
            ))}
          </div>

          {/* Bars container */}
          <div className="relative z-10 flex-1 pl-9 pr-2 h-full flex items-end justify-between gap-2 sm:gap-4 pb-[7px]">
            {data.map((point, idx) => {
              const total = point.completed + point.inProgress + point.created;
              const completedPct = (point.completed / maxVal) * 100;
              const inProgressPct = (point.inProgress / maxVal) * 100;
              const createdPct = (point.created / maxVal) * 100;
              const isHovered = hoveredIndex === idx;

              return (
                <div
                  key={point.day}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="relative flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                >
                  {/* Hover Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 bg-[#14191A] text-white rounded-lg px-3 py-2 text-[11px] shadow-lg whitespace-nowrap pointer-events-none">
                      <div className="font-bold mb-1">
                        {point.day} · {total} tasks
                      </div>
                      <div className="flex items-center justify-between gap-3 text-teal-300 tabular-nums">
                        <span>Completed:</span>
                        <span className="font-semibold text-white">{point.completed}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-teal-100 tabular-nums">
                        <span>In Progress:</span>
                        <span className="font-semibold text-white">{point.inProgress}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-stone-300 tabular-nums">
                        <span>Created:</span>
                        <span className="font-semibold text-white">{point.created}</span>
                      </div>
                    </div>
                  )}

                  {/* Stacked Column */}
                  <div
                    className={`w-5 sm:w-6 h-full flex flex-col justify-end gap-[2px] transition-transform duration-150 ${
                      isHovered ? 'scale-x-110' : ''
                    }`}
                  >
                    <div
                      className="w-full rounded-t-sm bg-[#DFE3DF] transition-all duration-300"
                      style={{ height: `${createdPct}%` }}
                    />
                    <div
                      className="w-full bg-[#5BB5A9] transition-all duration-300"
                      style={{ height: `${inProgressPct}%` }}
                    />
                    <div
                      className="w-full rounded-b-sm bg-[#0F766E] transition-all duration-300"
                      style={{ height: `${completedPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* X-Axis Day Labels */}
        <div className="pl-9 pr-2 flex items-center justify-between gap-2 sm:gap-4 mt-2">
          {data.map((point) => (
            <div
              key={point.day}
              className="flex-1 text-center text-[11.5px] font-medium text-stone-500"
            >
              {point.day}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-stone-100">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2 text-xs text-stone-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#5BB5A9]" />
            <span>In Progress</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#DFE3DF]" />
            <span>Created</span>
          </div>
        </div>
      </div>
    </section>
  );
}
