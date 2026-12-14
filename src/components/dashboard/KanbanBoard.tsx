import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Columns3,
  Plus,
} from 'lucide-react';
import type { Task, TaskPriority, TaskStatus, TeamMember } from '../../types/dashboard';
import { getNextStatus, groupTasksByStatus } from '../../utils/dashboardMetrics';
import { Avatar } from '../ui/Avatar';

interface KanbanBoardProps {
  tasks: Task[];
  team: TeamMember[];
  embedded?: boolean;
  onViewFullBoard?: () => void;
  onAddTask: (status: TaskStatus) => void;
  onSelectTask: (task: Task) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
}

const COLUMNS: {
  id: TaskStatus;
  title: string;
  topAccent: string;
  dotColor: string;
  headerText: string;
}[] = [
  {
    id: 'todo',
    title: 'To Do',
    topAccent: 'border-t-[#64748B]',
    dotColor: 'bg-[#64748B]',
    headerText: 'text-[#1E2425]',
  },
  {
    id: 'in_progress',
    title: 'In Progress',
    topAccent: 'border-t-[#0F766E]',
    dotColor: 'bg-[#0F766E]',
    headerText: 'text-[#0F766E]',
  },
  {
    id: 'review',
    title: 'Review',
    topAccent: 'border-t-[#C26D27]',
    dotColor: 'bg-[#C26D27]',
    headerText: 'text-[#9A531C]',
  },
  {
    id: 'done',
    title: 'Done',
    topAccent: 'border-t-[#15803D]',
    dotColor: 'bg-[#15803D]',
    headerText: 'text-[#15803D]',
  },
];

const PRIORITY_STYLES: Record<TaskPriority, { dot: string; text: string }> = {
  High: { dot: 'bg-[#C2410C]', text: 'text-[#9A3412]' },
  Medium: { dot: 'bg-[#C26D27]', text: 'text-[#8A4B16]' },
  Low: { dot: 'bg-[#0F766E]', text: 'text-[#0F766E]' },
};

export function KanbanBoard({
  tasks,
  team,
  embedded = false,
  onViewFullBoard,
  onAddTask,
  onSelectTask,
  onMoveTask,
}: KanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);
  const grouped = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  return (
    <section
      aria-label="Kanban Board"
      className="bg-white rounded-xl border border-[#E6E6E2] shadow-[0_1px_2px_rgba(20,25,26,0.03)] p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#F0F0EC]">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[#E9F5F3] text-[#0F766E] flex items-center justify-center shrink-0">
            <Columns3 className="w-3.5 h-3.5" />
          </span>
          <div>
            <h2 className="text-[15px] font-bold text-[#14191A] tracking-tight">Workflow Board</h2>
            <p className="text-[11px] text-[#787F7D]">Drag cards or use arrows to advance work</p>
          </div>
        </div>

        {embedded && onViewFullBoard ? (
          <button
            type="button"
            onClick={onViewFullBoard}
            className="text-xs font-semibold text-[#0F766E] hover:text-[#0D5E58] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>View Full Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onAddTask('todo')}
            className="px-3.5 py-2 rounded-lg bg-[#14191A] hover:bg-[#262E30] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        )}
      </div>

      {/* 4 Architectural Stone Columns with Top Accent Rule */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {COLUMNS.map((column) => {
          const columnTasks = grouped[column.id];
          const isDropTarget = dragOverColumn === column.id;

          return (
            <div
              key={column.id}
              data-testid={`kanban-column-${column.id}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverColumn !== column.id) setDragOverColumn(column.id);
              }}
              onDragLeave={() => {
                if (dragOverColumn === column.id) setDragOverColumn(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                if (droppedId) {
                  onMoveTask(droppedId, column.id);
                }
                setDraggedTaskId(null);
                setDragOverColumn(null);
              }}
              className={`rounded-xl bg-[#F4F5F3] border border-[#E6E6E2] border-t-2 ${column.topAccent} p-3 flex flex-col justify-between transition-all ${
                isDropTarget ? 'ring-2 ring-[#0F766E]/40 bg-[#EFF5F4]' : ''
              }`}
            >
              <div>
                {/* Column Title + Count */}
                <div className="flex items-center justify-between gap-2 px-1 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${column.dotColor}`} aria-hidden="true" />
                    <h3 className={`text-[13px] font-bold tracking-tight ${column.headerText}`}>
                      {column.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#5E6664] bg-white border border-[#E4E4DF] px-2 py-0.5 rounded-md tabular-nums">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Task Cards */}
                <div className="space-y-2.5 min-h-[120px]">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#D6D8D3] bg-white/60 py-6 px-3 text-center text-xs text-[#787F7D]">
                      Drop tasks here
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const assignee = memberMap.get(task.assigneeId);
                      const prevStatus = getNextStatus(task.status, 'prev');
                      const nextStatus = getNextStatus(task.status, 'next');
                      const prio = PRIORITY_STYLES[task.priority];

                      return (
                        <article
                          key={task.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedTaskId(task.id);
                            e.dataTransfer.setData('text/plain', task.id);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => {
                            setDraggedTaskId(null);
                            setDragOverColumn(null);
                          }}
                          className="group bg-white rounded-lg border border-[#E6E6E2] p-3.5 shadow-[0_1px_2px_rgba(20,25,26,0.03)] hover:border-[#C5D6D3] hover:shadow-[0_3px_10px_rgba(20,25,26,0.05)] transition-all"
                        >
                          {column.id === 'done' ? (
                            <div className="flex items-start justify-between gap-2.5">
                              <button
                                type="button"
                                onClick={() => onSelectTask(task)}
                                className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                                <div className="min-w-0">
                                  <div className="text-[13px] font-semibold text-[#1E2425] leading-snug group-hover:text-[#0F766E] transition-colors">
                                    {task.title}
                                  </div>
                                  <div className="text-[11px] text-[#787F7D] mt-1 tabular-nums">
                                    {task.dueDate}
                                  </div>
                                </div>
                              </button>

                              {prevStatus && (
                                <button
                                  type="button"
                                  onClick={() => onMoveTask(task.id, prevStatus)}
                                  aria-label={`Move "${task.title}" back to Review`}
                                  title="Move back to Review"
                                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-md text-[#787F7D] hover:text-[#14191A] hover:bg-[#F3F4F2] transition-all cursor-pointer shrink-0"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onSelectTask(task)}
                                  className="text-left text-[13px] font-semibold text-[#1E2425] leading-snug hover:text-[#0F766E] transition-colors cursor-pointer flex-1"
                                >
                                  {task.title}
                                </button>
                                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                                  {prevStatus && (
                                    <button
                                      type="button"
                                      onClick={() => onMoveTask(task.id, prevStatus)}
                                      aria-label={`Move "${task.title}" to previous column`}
                                      title="Move left"
                                      className="p-1 rounded-md text-[#787F7D] hover:text-[#14191A] hover:bg-[#F3F4F2] cursor-pointer"
                                    >
                                      <ArrowLeft className="w-3 h-3" />
                                    </button>
                                  )}
                                  {nextStatus && (
                                    <button
                                      type="button"
                                      onClick={() => onMoveTask(task.id, nextStatus)}
                                      aria-label={`Move "${task.title}" to next column`}
                                      title="Move right"
                                      className="p-1 rounded-md text-[#787F7D] hover:text-[#0F766E] hover:bg-[#E9F5F3] cursor-pointer"
                                    >
                                      <ArrowRight className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#F3F3EF]">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap ${prio.text}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${prio.dot}`} aria-hidden="true" />
                                    <span>{task.priority}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11px] text-[#787F7D] tabular-nums whitespace-nowrap">
                                    <Calendar className="w-3 h-3" aria-hidden="true" />
                                    <span>{task.dueDate}</span>
                                  </span>
                                </div>
                                <Avatar member={assignee} size="xs" />
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Add Task Button at bottom of column */}
              <button
                type="button"
                onClick={() => onAddTask(column.id)}
                aria-label={`Add Task to ${column.title}`}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-white hover:bg-[#E9F5F3] border border-[#E4E4DF] hover:border-[#BFE0DA] text-[#333B3A] hover:text-[#0F766E] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
