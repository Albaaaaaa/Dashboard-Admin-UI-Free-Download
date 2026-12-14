import { useMemo, useState } from 'react';
import { Download, Plus, Search } from 'lucide-react';
import type { Project, ProjectColor, TeamMember } from '../../types/dashboard';
import { buildProjectsCsv } from '../../utils/dashboardMetrics';
import { Avatar } from '../ui/Avatar';

interface ProjectsViewProps {
  projects: Project[];
  team: TeamMember[];
  onCreateProject: () => void;
  onSelectProject: (project: Project) => void;
  onUpdateProjectProgress: (projectId: string, progress: number) => void;
}

const BAR_COLORS: Record<ProjectColor, string> = {
  blue: 'bg-[#0F766E]',
  purple: 'bg-[#8B5CF6]',
  green: 'bg-[#10B981]',
  orange: 'bg-[#F59E0B]',
};

export function ProjectsView({
  projects,
  team,
  onCreateProject,
  onSelectProject,
  onUpdateProjectProgress,
}: ProjectsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Project['status']>('All');

  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [projects, query, statusFilter]);

  const handleExportCsv = () => {
    const csv = buildProjectsCsv(filtered, team);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dashboardalba-projects.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track milestones, budget utilization, and delivery status across {projects.length} projects.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onCreateProject}
            className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E6E6E2] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects or clients..."
            aria-label="Filter projects or clients"
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F7F7F5] text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F7F7F5] rounded-xl self-start md:self-auto">
          {(['All', 'Active', 'At Risk', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-semibold text-slate-700">No projects match your filter</p>
            <p className="text-xs text-slate-500 mt-1">
              Clear your search query or create a new project.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11.5px] font-semibold text-slate-500 bg-[#FAFBFD]">
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-4">Lead</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 min-w-[200px]">Progress</th>
                  <th className="py-3 px-4 text-right">Budget</th>
                  <th className="py-3 px-5 text-right">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((project) => {
                  const lead = memberMap.get(project.leadId);
                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-[#F7F7F5] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="font-semibold text-slate-900 group-hover:text-[#0F766E] transition-colors">
                            {project.name}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {project.client} · {project.category}
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Avatar member={lead} size="xs" />
                          <span className="text-slate-700 whitespace-nowrap">
                            {lead?.name ?? 'Unassigned'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            project.status === 'At Risk'
                              ? 'text-amber-600'
                              : project.status === 'Completed'
                                ? 'text-emerald-600'
                                : 'text-[#0F766E]'
                          }`}
                        >
                          {project.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${BAR_COLORS[project.color]}`}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            aria-label={`${project.name} progress percentage`}
                            value={project.progress}
                            onChange={(e) =>
                              onUpdateProjectProgress(
                                project.id,
                                Math.min(100, Math.max(0, Number(e.target.value) || 0))
                              )
                            }
                            className="w-12 h-7 px-1.5 text-right rounded-lg border border-slate-200 text-xs font-bold text-slate-800 tabular-nums focus:border-[#0F766E] focus:outline-none"
                          />
                          <span className="text-slate-400 text-[11px]">%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          ${project.spent.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          of ${project.budget.toLocaleString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right text-slate-600 tabular-nums whitespace-nowrap">
                        {project.dueDate}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
