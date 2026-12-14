import { CheckCircle2, Clock, Folder, Users } from 'lucide-react';
import type { NavSection } from '../../types/dashboard';
import type { DashboardKpis } from '../../utils/dashboardMetrics';

interface KpiRowProps {
  kpis: DashboardKpis;
  onSelectSection: (section: NavSection) => void;
}

export function KpiRow({ kpis, onSelectSection }: KpiRowProps) {
  const cards = [
    {
      id: 'active-projects',
      label: 'Active Projects',
      value: kpis.activeProjects,
      delta: `↑ ${kpis.activeProjectsDelta}`,
      deltaPositive: true,
      subtext: 'vs last month',
      icon: Folder,
      iconClass: 'bg-[#E9F5F3] text-[#0F766E]',
      target: 'projects' as NavSection,
    },
    {
      id: 'tasks-completed',
      label: 'Tasks Completed',
      value: kpis.tasksCompleted,
      delta: `↑ ${kpis.tasksCompletedDelta}`,
      deltaPositive: true,
      subtext: 'vs last month',
      icon: CheckCircle2,
      iconClass: 'bg-[#ECFDF3] text-[#15803D]',
      target: 'tasks' as NavSection,
    },
    {
      id: 'pending-tasks',
      label: 'Pending Tasks',
      value: kpis.pendingTasks,
      delta: `↓ ${kpis.pendingTasksDelta}`,
      deltaPositive: false,
      subtext: 'vs last month',
      icon: Clock,
      iconClass: 'bg-[#FEF3E6] text-[#C26D27]',
      target: 'kanban' as NavSection,
    },
    {
      id: 'team-members',
      label: 'Team Members',
      value: kpis.teamMembers,
      delta: `↑ ${kpis.teamMembersDelta}`,
      deltaPositive: true,
      subtext: 'Active this month',
      icon: Users,
      iconClass: 'bg-[#F1F2F0] text-[#334155]',
      target: 'team' as NavSection,
    },
  ];

  return (
    <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectSection(card.target)}
            className="bg-white rounded-xl border border-[#E6E6E2] hover:border-[#0F766E]/40 transition-all p-4.5 flex flex-col justify-between text-left cursor-pointer group"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12.5px] font-medium text-stone-500 truncate">
                {card.label}
              </span>
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${card.iconClass}`}
              >
                <Icon className="w-4 h-4" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2 pt-2.5 border-t border-stone-100">
              <span className="font-display text-[28px] leading-none font-extrabold text-[#14191A] tabular-nums">
                {card.value}
              </span>
              <div className="text-right">
                <span
                  className={`text-xs font-semibold tabular-nums whitespace-nowrap ${
                    card.deltaPositive ? 'text-[#0F766E]' : 'text-[#C26D27]'
                  }`}
                >
                  {card.delta}
                </span>
                <span className="text-[11px] text-stone-400 ml-1.5 whitespace-nowrap">
                  {card.subtext}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </section>
  );
}
