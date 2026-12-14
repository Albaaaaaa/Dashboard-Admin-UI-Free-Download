import { Download, FileSpreadsheet } from 'lucide-react';
import type { Project, Task, TeamMember } from '../../types/dashboard';
import { buildProjectsCsv } from '../../utils/dashboardMetrics';

interface ReportsViewProps {
  projects: Project[];
  tasks: Task[];
  team: TeamMember[];
  onExportJson: () => void;
}

export function ReportsView({ projects, tasks, team, onExportJson }: ReportsViewProps) {
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const avgProgress =
    projects.length > 0
      ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
      : 0;
  const atRiskCount = projects.filter((p) => p.status === 'At Risk').length;

  const handleDownloadCsv = () => {
    const csv = buildProjectsCsv(projects, team);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dashboardalba-executive-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Portfolio budget utilization, team throughput, and sprint completion telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
          <div className="text-xs font-medium text-slate-500">Total Portfolio Budget</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            ${totalBudget.toLocaleString()}
          </div>
          <div className="text-[11.5px] text-slate-400 mt-1">Across {projects.length} projects</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
          <div className="text-xs font-medium text-slate-500">Budget Utilized</div>
          <div className="font-display text-2xl font-bold text-[#0F766E] tabular-nums mt-1">
            ${totalSpent.toLocaleString()}
          </div>
          <div className="text-[11.5px] text-emerald-600 font-semibold mt-1 tabular-nums">
            {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% of allocated cap
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
          <div className="text-xs font-medium text-slate-500">Average Completion</div>
          <div className="font-display text-2xl font-bold text-emerald-600 tabular-nums mt-1">
            {avgProgress}%
          </div>
          <div className="text-[11.5px] text-slate-400 mt-1">{tasks.length} tracked board tasks</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
          <div className="text-xs font-medium text-slate-500">At-Risk Deliverables</div>
          <div className="font-display text-2xl font-bold text-amber-600 tabular-nums mt-1">
            {atRiskCount}
          </div>
          <div className="text-[11.5px] text-slate-400 mt-1">Requires milestone review</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Budget Burn by Project */}
        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-4">Budget Burn by Project</h2>
          <div className="space-y-4">
            {projects.slice(0, 6).map((p) => {
              const pct = p.budget > 0 ? Math.min(100, Math.round((p.spent / p.budget) * 100)) : 0;
              return (
                <div key={p.id}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800">{p.name}</span>
                    <span className="text-slate-500 tabular-nums">
                      ${p.spent.toLocaleString()} / ${p.budget.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct > 85 ? 'bg-amber-500' : 'bg-[#0F766E]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Completion & Utilization */}
        <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-4">Team Velocity & Utilization</h2>
          <div className="space-y-4">
            {team.map((member) => (
              <div key={member.id}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-800">
                    {member.name}{' '}
                    <span className="font-normal text-slate-400">· {member.role}</span>
                  </span>
                  <span className="text-slate-600 font-semibold tabular-nums">
                    {member.tasksCompleted} tasks · {member.utilization}% load
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${member.utilization}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
