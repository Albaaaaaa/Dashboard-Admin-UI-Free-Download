import { ArrowRight, Database, Folder, Megaphone, Smartphone } from 'lucide-react';
import type { Project, ProjectColor } from '../../types/dashboard';

interface ProjectProgressCardProps {
  projects: Project[];
  onViewAll: () => void;
  onSelectProject: (project: Project) => void;
}

const COLOR_STYLES: Record<
  ProjectColor,
  {
    iconBg: string;
    iconText: string;
    barBg: string;
    dotBg: string;
  }
> = {
  blue: {
    iconBg: 'bg-[#E9F5F3]',
    iconText: 'text-[#0F766E]',
    barBg: 'bg-[#0F766E]',
    dotBg: 'bg-[#0F766E]',
  },
  purple: {
    iconBg: 'bg-[#F1F3F5]',
    iconText: 'text-[#475569]',
    barBg: 'bg-[#475569]',
    dotBg: 'bg-[#475569]',
  },
  green: {
    iconBg: 'bg-[#ECF6F0]',
    iconText: 'text-[#15803D]',
    barBg: 'bg-[#2E8B57]',
    dotBg: 'bg-[#2E8B57]',
  },
  orange: {
    iconBg: 'bg-[#FBF2EA]',
    iconText: 'text-[#C26D27]',
    barBg: 'bg-[#C26D27]',
    dotBg: 'bg-[#C26D27]',
  },
};

function ProjectIcon({ color }: { color: ProjectColor }) {
  if (color === 'purple') return <Smartphone className="w-3.5 h-3.5" />;
  if (color === 'green') return <Database className="w-3.5 h-3.5" />;
  if (color === 'orange') return <Megaphone className="w-3.5 h-3.5" />;
  return <Folder className="w-3.5 h-3.5" />;
}

export function ProjectProgressCard({
  projects,
  onViewAll,
  onSelectProject,
}: ProjectProgressCardProps) {
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const displayProjects = featured.length > 0 ? featured : projects.slice(0, 4);

  return (
    <section
      aria-label="Project Progress"
      className="bg-white rounded-xl border border-[#E6E6E2] shadow-[0_1px_2px_rgba(20,25,26,0.03)] p-5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#F0F0EC]">
        <div>
          <h2 className="text-[15px] font-bold text-[#14191A] tracking-tight">Project Progress</h2>
          <p className="text-[11px] text-[#787F7D] mt-0.5">Active milestone completion</p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-[#0F766E] hover:text-[#0D5E58] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-4 flex-1 flex flex-col justify-between py-0.5">
        {displayProjects.map((project) => {
          const style = COLOR_STYLES[project.color];
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="w-full flex items-center gap-3 group text-left rounded-lg p-1.5 -mx-1.5 hover:bg-[#F7F7F5] transition-colors cursor-pointer"
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBg} ${style.iconText}`}
              >
                <ProjectIcon color={project.color} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[13px] font-semibold text-[#1E2425] group-hover:text-[#0F766E] transition-colors truncate">
                    {project.name}
                  </span>
                  <span className="text-[12.5px] font-bold text-[#14191A] tabular-nums shrink-0">
                    {project.progress}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#ECECE8] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.barBg}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
