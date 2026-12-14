import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Plus, Search, Trash2 } from 'lucide-react';
import type {
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  TeamMember,
} from '../../types/dashboard';
import { filterTasks } from '../../utils/dashboardMetrics';
import { Avatar } from '../ui/Avatar';

interface TasksViewProps {
  tasks: Task[];
  projects: Project[];
  team: TeamMember[];
  initialStatusFilter?: TaskStatus | 'all';
  onAddTask: (status: TaskStatus) => void;
  onSelectTask: (task: Task) => void;
  onMoveTask: (taskId: string, status: TaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
};

const PRIORITY_TEXT: Record<TaskPriority, string> = {
  High: 'text-rose-600 bg-rose-50',
  Medium: 'text-amber-700 bg-amber-50',
  Low: 'text-emerald-700 bg-emerald-50',
};

export function TasksView({
  tasks,
  projects,
  team,
  initialStatusFilter = 'all',
  onAddTask,
  onSelectTask,
  onMoveTask,
  onDeleteTask,
}: TasksViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>(initialStatusFilter);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');

  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const visibleTasks = useMemo(
    () =>
      filterTasks(tasks, {
        query,
        status: statusFilter,
        priority: priorityFilter,
        projectId: projectFilter,
      }),
    [tasks, query, statusFilter, priorityFilter, projectFilter]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage deliverables, toggle completion, and assign priorities across active sprints.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAddTask('todo')}
          className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Task</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#E6E6E2] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks by title or notes..."
            aria-label="Search tasks"
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F7F7F5] text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
          className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
          className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
        >
          <option value="all">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
        >
          <option value="all">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tasks Table */}
      <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        {visibleTasks.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-semibold text-slate-700">No tasks found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your filters or create a new task.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11.5px] font-semibold text-slate-500 bg-[#FAFBFD]">
                  <th className="py-3 px-5">Task</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 text-right">Due</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visibleTasks.map((task) => {
                  const assignee = memberMap.get(task.assigneeId);
                  const project = projectMap.get(task.projectId);
                  const isDone = task.status === 'done';

                  return (
                    <tr key={task.id} className="hover:bg-[#F7F7F5] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onMoveTask(task.id, isDone ? 'todo' : 'done')}
                            aria-label={
                              isDone
                                ? `Mark "${task.title}" as To Do`
                                : `Mark "${task.title}" as Done`
                            }
                            className="text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer shrink-0"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectTask(task)}
                            className={`font-semibold text-left hover:text-[#0F766E] cursor-pointer ${
                              isDone ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {project?.name ?? 'General'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Avatar member={assignee} size="xs" />
                          <span className="text-slate-700 whitespace-nowrap">
                            {assignee?.name ?? 'Unassigned'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${PRIORITY_TEXT[task.priority]}`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Change stage for ${task.title}`}
                          value={task.status}
                          onChange={(e) => onMoveTask(task.id, e.target.value as TaskStatus)}
                          className="h-7 px-2 rounded-lg border border-slate-200 bg-white text-[11.5px] font-medium text-slate-700"
                        >
                          {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right text-slate-500 tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete task ${task.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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
        )}
      </div>
    </div>
  );
}
