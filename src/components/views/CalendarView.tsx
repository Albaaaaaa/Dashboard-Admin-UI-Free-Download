import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Plus, Trash2 } from 'lucide-react';
import type { CalendarEvent, TeamMember } from '../../types/dashboard';
import { AvatarStack } from '../ui/Avatar';

interface CalendarViewProps {
  events: CalendarEvent[];
  team: TeamMember[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

const COLOR_DOT: Record<CalendarEvent['color'], string> = {
  blue: 'bg-[#0F766E]',
  red: 'bg-[#EF4444]',
  amber: 'bg-[#F59E0B]',
  green: 'bg-[#10B981]',
};

// May 2025 starts on Thursday (offset 3 when week starts Mon)
const MAY_2025_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const LEADING_BLANKS = 3;

export function CalendarView({
  events,
  team,
  onAddEvent,
  onDeleteEvent,
}: CalendarViewProps) {
  const [selectedDay, setSelectedDay] = useState<number>(14);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('2:00 PM');
  const [endTime, setEndTime] = useState('3:00 PM');
  const [color, setColor] = useState<CalendarEvent['color']>('blue');
  const [location, setLocation] = useState('Zoom · DashboardAlba Room');
  const [formError, setFormError] = useState<string | null>(null);

  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);

  const eventsByDay = useMemo(() => {
    const map = new Map<number, CalendarEvent[]>();
    for (const ev of events) {
      const list = map.get(ev.day) ?? [];
      list.push(ev);
      map.set(ev.day, list);
    }
    return map;
  }, [events]);

  const selectedDayEvents = eventsByDay.get(selectedDay) ?? [];

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Meeting title is required.');
      return;
    }
    onAddEvent({
      title: title.trim(),
      day: selectedDay,
      startTime: startTime.trim() || '10:00 AM',
      endTime: endTime.trim() || '11:00 AM',
      color,
      attendeeIds: [team[0]?.id ?? 'm1', team[1]?.id ?? 'm2'],
      location: location.trim() || 'Google Meet',
      notes: 'Scheduled from DashboardAlba Calendar.',
    });
    setTitle('');
    setFormError(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Calendar — May 2025</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Coordinate design reviews, sprint ceremonies, and client milestones across the team.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Monthly Grid */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5">
          <div className="grid grid-cols-7 gap-2 mb-3 text-center text-xs font-semibold text-slate-400">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: LEADING_BLANKS }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-20 rounded-xl bg-slate-50/50" />
            ))}
            {MAY_2025_DAYS.map((day) => {
              const dayEvents = eventsByDay.get(day) ?? [];
              const isSelected = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  aria-pressed={isSelected}
                  className={`h-20 rounded-xl p-2 flex flex-col justify-between text-left border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0F766E] bg-[#E9F5F3]/70 ring-1 ring-[#0F766E]/30'
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums ${
                      isSelected ? 'bg-[#0F766E] text-white' : 'text-slate-700'
                    }`}
                  >
                    {day}
                  </span>
                  <div className="space-y-1 w-full overflow-hidden">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center gap-1 text-[10.5px] font-medium text-slate-700 truncate"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${COLOR_DOT[ev.color]}`} />
                        <span className="truncate">{ev.title}</span>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[10px] font-semibold text-[#0F766E]">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda & Quick Add */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#0F766E]" />
                <span>May {selectedDay}, 2025</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {selectedDayEvents.length} events
              </span>
            </div>

            {selectedDayEvents.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center bg-[#F8FAFC] rounded-xl">
                No events scheduled for May {selectedDay}.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayEvents.map((ev) => {
                  const attendees = ev.attendeeIds
                    .map((id) => memberMap.get(id))
                    .filter((m): m is TeamMember => Boolean(m));
                  return (
                    <div
                      key={ev.id}
                      className="p-3.5 rounded-xl border border-slate-100 bg-[#FAFBFD] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${COLOR_DOT[ev.color]}`} />
                          <h3 className="text-xs font-bold text-slate-900">{ev.title}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(ev.id)}
                          aria-label={`Delete event ${ev.title}`}
                          className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {ev.startTime} – {ev.endTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {ev.location}
                        </span>
                      </div>
                      <div className="pt-1 flex items-center justify-between">
                        <AvatarStack members={attendees} extraCount={ev.extraAttendees} size="xs" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Schedule New Event Form */}
          <form
            onSubmit={handleCreateEvent}
            noValidate
            className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Schedule on May {selectedDay}
            </h3>

            {formError && (
              <div role="alert" className="text-xs text-rose-600 font-medium">
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="ev-title" className="block text-[11.5px] font-semibold text-slate-600 mb-1">
                Event Title
              </label>
              <input
                id="ev-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., QA Release Sign-off"
                className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ev-start" className="block text-[11.5px] font-semibold text-slate-600 mb-1">
                  Start
                </label>
                <input
                  id="ev-start"
                  type="text"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ev-end" className="block text-[11.5px] font-semibold text-slate-600 mb-1">
                  End
                </label>
                <input
                  id="ev-end"
                  type="text"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ev-color" className="block text-[11.5px] font-semibold text-slate-600 mb-1">
                  Tag Color
                </label>
                <select
                  id="ev-color"
                  value={color}
                  onChange={(e) => setColor(e.target.value as CalendarEvent['color'])}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  <option value="blue">Blue (Design)</option>
                  <option value="red">Red (Sprint)</option>
                  <option value="amber">Amber (Client)</option>
                  <option value="green">Green (Demo)</option>
                </select>
              </div>
              <div>
                <label htmlFor="ev-loc" className="block text-[11.5px] font-semibold text-slate-600 mb-1">
                  Location
                </label>
                <input
                  id="ev-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Calendar</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
