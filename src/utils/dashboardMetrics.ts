import { DATE_RANGE_OPTIONS } from '../data/seedData';
import type {
  DateRangeKey,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  TeamMember,
} from '../types/dashboard';

// Archived monthly task baseline so initial seed board (3 Done, 3 In Progress, 2 Review, 4 To Do)
// yields the exact FlowTask overview metrics: 186 Completed, 48 Pending/In Progress, 14 To Do (248 Total).
const ARCHIVE_BASELINE = {
  completed: 183,
  inProgress: 43, // + 3 in_progress + 2 review = 48
  todo: 10, // + 4 todo = 14
};

export interface DashboardKpis {
  activeProjects: number;
  activeProjectsDelta: string;
  tasksCompleted: number;
  tasksCompletedDelta: string;
  pendingTasks: number;
  pendingTasksDelta: string;
  teamMembers: number;
  teamMembersDelta: string;
  overviewCompleted: number;
  overviewInProgress: number;
  overviewTodo: number;
  overviewTotal: number;
}

export function computeDashboardKpis(
  projects: Project[],
  tasks: Task[],
  team: TeamMember[],
  dateRange: DateRangeKey
): DashboardKpis {
  const rangeConfig =
    DATE_RANGE_OPTIONS.find((opt) => opt.key === dateRange) ?? DATE_RANGE_OPTIONS[0];

  const activeProjects = projects.filter((p) => p.status !== 'Completed').length;
  const boardDone = tasks.filter((t) => t.status === 'done').length;
  const boardActive = tasks.filter(
    (t) => t.status === 'in_progress' || t.status === 'review'
  ).length;
  const boardTodo = tasks.filter((t) => t.status === 'todo').length;

  const overviewCompleted = Math.max(
    boardDone,
    ARCHIVE_BASELINE.completed + boardDone + rangeConfig.completedOffset
  );
  const overviewInProgress = Math.max(
    boardActive,
    ARCHIVE_BASELINE.inProgress + boardActive + rangeConfig.pendingOffset
  );
  const overviewTodo = ARCHIVE_BASELINE.todo + boardTodo;
  const overviewTotal = overviewCompleted + overviewInProgress + overviewTodo;

  return {
    activeProjects,
    activeProjectsDelta: rangeConfig.activeProjectsDelta,
    tasksCompleted: overviewCompleted,
    tasksCompletedDelta: rangeConfig.completedDelta,
    pendingTasks: overviewInProgress,
    pendingTasksDelta: rangeConfig.pendingDelta,
    teamMembers: team.length,
    teamMembersDelta: rangeConfig.teamDelta,
    overviewCompleted,
    overviewInProgress,
    overviewTodo,
    overviewTotal,
  };
}

export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  return {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    review: tasks.filter((t) => t.status === 'review'),
    done: tasks.filter((t) => t.status === 'done'),
  };
}

export function filterTasks(
  tasks: Task[],
  filters: {
    query?: string;
    status?: TaskStatus | 'all';
    priority?: TaskPriority | 'all';
    projectId?: string;
    assigneeId?: string;
  }
): Task[] {
  const q = filters.query?.trim().toLowerCase() ?? '';
  return tasks.filter((task) => {
    if (filters.status && filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.priority && filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.projectId && filters.projectId !== 'all' && task.projectId !== filters.projectId) {
      return false;
    }
    if (
      filters.assigneeId &&
      filters.assigneeId !== 'all' &&
      task.assigneeId !== filters.assigneeId
    ) {
      return false;
    }
    if (q) {
      return (
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        task.priority.toLowerCase().includes(q) ||
        task.dueDate.toLowerCase().includes(q)
      );
    }
    return true;
  });
}

export function getNextStatus(status: TaskStatus, direction: 'prev' | 'next'): TaskStatus | null {
  const order: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
  const index = order.indexOf(status);
  if (index === -1) return null;
  const target = direction === 'next' ? index + 1 : index - 1;
  return order[target] ?? null;
}

export function formatDurationHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function formatDurationShort(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours === 0) return `${Math.max(1, minutes)}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function buildProjectsCsv(projects: Project[], team: TeamMember[]): string {
  const memberById = new Map(team.map((m) => [m.id, m.name]));
  const headers = ['ID', 'Project', 'Client', 'Category', 'Status', 'Progress (%)', 'Due Date', 'Budget ($)', 'Spent ($)', 'Lead'];
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rows = projects.map((p) =>
    [
      p.id,
      p.name,
      p.client,
      p.category,
      p.status,
      p.progress,
      p.dueDate,
      p.budget,
      p.spent,
      memberById.get(p.leadId) ?? 'Unassigned',
    ]
      .map(escapeCsv)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
