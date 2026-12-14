import { useMemo, useState } from 'react';
import { ArrowRight, CalendarPlus } from 'lucide-react';
import { WEEK_DAYS } from '../../data/seedData';
import type { CalendarEvent, TeamMember } from '../../types/dashboard';
import { AvatarStack } from '../ui/Avatar';

interface ThisWeekCardProps {
  events: CalendarEvent[];
  team: TeamMember[];
  onViewCalendar: () => void;
}

const EVENT_DOT_COLORS: Record<CalendarEvent['color'], string> = {
  blue: 'bg-[#0F766E]',
  red: 'bg-[#C26D27]',
  amber: 'bg-[#475569]',
  green: 'bg-[#15803D]',
};

export function ThisWeekCard({ events, team, onViewCalendar }: ThisWeekCardProps) {
  const [selectedDay, setSelectedDay] = useState<number>(14);

  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);

  const dayEvents = useMemo(
    () => events.filter((ev) => ev.day === selectedDay),
    [events, selectedDay]
  );

  const dayIndicatorMap = useMemo(() => {
    const map = new Map<number, CalendarEvent['color']>();
    for (const ev of events) {
      if (!map.has(ev.day)) {
        map.set(ev.day, ev.color);
      }
    }
    return map;
  }, [events]);

  return (
    <section
      aria-label="This Week Schedule"
      className="bg-white rounded-xl border border-[#E6E6E2] shadow-[0_1px_2px_rgba(20,25,26,0.03)] p-5 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#F0F0EC]">
          <div>
            <h2 className="text-[15px] font-bold text-[#14191A] tracking-tight">This Week</h2>
            <p className="text-[11px] text-[#787F7D] mt-0.5">May 12 – 18 cadence</p>
          </div>
          <button
            type="button"
            onClick={onViewCalendar}
            className="text-xs font-semibold text-[#0F766E] hover:text-[#0D5E58] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>View Calendar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 7-Day Week Strip */}
        <div className="grid grid-cols-7 gap-1 mb-4 pb-3 border-b border-[#F0F0EC]">
          {WEEK_DAYS.map((item) => {
            const isSelected = selectedDay === item.day;
            const dotColor = dayIndicatorMap.get(item.day);
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => setSelectedDay(item.day)}
                aria-pressed={isSelected}
                aria-label={`${item.label} May ${item.day}`}
                className="flex flex-col items-center gap-1 py-1 rounded-lg transition-colors cursor-pointer group"
              >
                <span className="text-[10.5px] font-medium text-[#787F7D] uppercase tracking-wider">
                  {item.label}
                </span>
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums transition-all ${
                    isSelected
                      ? 'bg-[#14191A] text-white shadow-xs'
                      : 'text-[#333B3A] group-hover:bg-[#F3F4F2]'
                  }`}
                >
                  {item.day}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full ${
                    dotColor ? EVENT_DOT_COLORS[dotColor] : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda */}
      <div className="space-y-2.5 flex-1">
        {dayEvents.length === 0 ? (
          <div className="h-full min-h-[115px] flex flex-col items-center justify-center text-center px-3 py-4 rounded-lg bg-[#F7F7F5] border border-dashed border-[#DEDED8]">
            <CalendarPlus className="w-4 h-4 text-[#787F7D] mb-1.5" />
            <p className="text-xs font-semibold text-[#333B3A]">No sessions on May {selectedDay}</p>
            <button
              type="button"
              onClick={onViewCalendar}
              className="mt-1.5 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Schedule an event
            </button>
          </div>
        ) : (
          dayEvents.map((ev) => {
            const attendees = ev.attendeeIds
              .map((id) => memberMap.get(id))
              .filter((m): m is TeamMember => Boolean(m));
            return (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-2 py-1.5 px-2 -mx-2 rounded-lg hover:bg-[#F7F7F5] transition-colors"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${EVENT_DOT_COLORS[ev.color]}`}
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1E2425] truncate">
                      {ev.title}
                    </div>
                    <div className="text-[11px] text-[#787F7D] tabular-nums mt-0.5">
                      {ev.startTime} – {ev.endTime}
                    </div>
                  </div>
                </div>
                <AvatarStack members={attendees} extraCount={ev.extraAttendees} size="xs" />
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
