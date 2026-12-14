import { useEffect, useMemo, useState } from 'react';
import { Clock, Pause, Play, Square, Trash2 } from 'lucide-react';
import type { Project, TeamMember, TimeLog } from '../../types/dashboard';
import { formatDurationHms, formatDurationShort } from '../../utils/dashboardMetrics';
import { Avatar } from '../ui/Avatar';

interface TimeTrackingViewProps {
  projects: Project[];
  team: TeamMember[];
  timeLogs: TimeLog[];
  onAddTimeLog: (log: Omit<TimeLog, 'id'>) => void;
  onDeleteTimeLog: (id: string) => void;
}

export function TimeTrackingView({
  projects,
  team,
  timeLogs,
  onAddTimeLog,
  onDeleteTimeLog,
}: TimeTrackingViewProps) {
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id ?? 'p1');
  const [taskTitle, setTaskTitle] = useState('');
  const [billable, setBillable] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);

  const totalSeconds = useMemo(
    () => timeLogs.reduce((acc, log) => acc + log.durationSeconds, 0),
    [timeLogs]
  );
  const billableSeconds = useMemo(
    () =>
      timeLogs
        .filter((l) => l.billable)
        .reduce((acc, log) => acc + log.durationSeconds, 0),
    [timeLogs]
  );

  const handleStopAndLog = () => {
    if (!taskTitle.trim()) {
      setValidationError('Enter a work description before logging this session.');
      return;
    }
    const loggedSeconds = Math.max(60, elapsedSeconds);
    onAddTimeLog({
      projectId: selectedProjectId,
      taskTitle: taskTitle.trim(),
      memberId: team[0]?.id ?? 'm1',
      date: 'May 14, 2025',
      durationSeconds: loggedSeconds,
      billable,
    });
    setIsRunning(false);
    setElapsedSeconds(0);
    setTaskTitle('');
    setValidationError(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Time Tracking</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track billable hours in real time and review logged sessions across projects.
        </p>
      </div>

      {/* Live Stopwatch Bar */}
      <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <input
            type="text"
            value={taskTitle}
            onChange={(e) => {
              setTaskTitle(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="What are you working on?"
            aria-label="Work session description"
            className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-[#0F766E] focus:outline-none"
          />

          <select
            aria-label="Select project for timer"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 px-3 h-10 rounded-xl bg-[#F7F7F5] text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={billable}
              onChange={(e) => setBillable(e.target.checked)}
              className="rounded border-slate-300 text-[#0F766E]"
            />
            <span>Billable</span>
          </label>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              data-testid="timer-readout"
              className="font-mono text-lg font-bold text-slate-900 tabular-nums px-3 py-1.5 rounded-xl bg-[#F7F7F5] min-w-[104px] text-center"
            >
              {formatDurationHms(elapsedSeconds)}
            </div>

            {!isRunning ? (
              <button
                type="button"
                onClick={() => setIsRunning(true)}
                className="h-10 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{elapsedSeconds > 0 ? 'Resume' : 'Start Timer'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsRunning(false)}
                className="h-10 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStopAndLog}
              disabled={elapsedSeconds === 0 && !isRunning}
              className="h-10 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Log Time</span>
            </button>
          </div>
        </div>

        {validationError && (
          <div role="alert" className="text-xs font-medium text-rose-600">
            {validationError}
          </div>
        )}
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-4">
          <div className="text-xs font-medium text-slate-500">Total Logged</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatDurationShort(totalSeconds)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-4">
          <div className="text-xs font-medium text-slate-500">Billable Hours</div>
          <div className="font-display text-2xl font-bold text-emerald-600 tabular-nums mt-1">
            {formatDurationShort(billableSeconds)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-4">
          <div className="text-xs font-medium text-slate-500">Billable Ratio</div>
          <div className="font-display text-2xl font-bold text-[#0F766E] tabular-nums mt-1">
            {totalSeconds > 0 ? Math.round((billableSeconds / totalSeconds) * 100) : 0}%
          </div>
        </div>
      </div>

      {/* Time Logs Table */}
      <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0F766E]" />
            <span>Recent Time Entries</span>
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">{timeLogs.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFBFD] text-slate-500 font-semibold">
                <th className="py-3 px-5">Session</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Billing</th>
                <th className="py-3 px-4 text-right">Date</th>
                <th className="py-3 px-4 text-right">Duration</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {timeLogs.map((log) => {
                const project = projectMap.get(log.projectId);
                const member = memberMap.get(log.memberId);
                return (
                  <tr key={log.id} className="hover:bg-[#F7F7F5]">
                    <td className="py-3.5 px-5 font-semibold text-slate-900">{log.taskTitle}</td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {project?.name ?? 'General'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <Avatar member={member} size="xs" />
                        <span className="text-slate-700 whitespace-nowrap">{member?.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          log.billable ? 'text-emerald-600' : 'text-slate-500'
                        }`}
                      >
                        {log.billable ? 'Billable' : 'Internal'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-500 tabular-nums whitespace-nowrap">
                      {log.date}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatDurationHms(log.durationSeconds)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTimeLog(log.id)}
                        aria-label={`Delete time entry ${log.taskTitle}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
