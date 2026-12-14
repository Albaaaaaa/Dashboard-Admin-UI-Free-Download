import { useEffect, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type {
  Project,
  SubTask,
  Task,
  TaskPriority,
  TaskStatus,
  TeamMember,
} from '../../types/dashboard';
import { Modal } from '../ui/Modal';

interface TaskModalProps {
  open: boolean;
  initialTask: Task | null;
  defaultStatus: TaskStatus;
  projects: Project[];
  team: TeamMember[];
  onClose: () => void;
  onSave: (taskData: Omit<Task, 'id'>, existingId?: string) => void;
  onDelete?: (taskId: string) => void;
}

export function TaskModal({
  open,
  initialTask,
  defaultStatus,
  projects,
  team,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('May 24');
  const [assigneeId, setAssigneeId] = useState(team[0]?.id ?? 'm1');
  const [projectId, setProjectId] = useState(projects[0]?.id ?? 'p1');
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setPriority(initialTask.priority);
      setDueDate(initialTask.dueDate);
      setAssigneeId(initialTask.assigneeId);
      setProjectId(initialTask.projectId);
      setSubtasks(initialTask.subtasks);
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('Medium');
      setDueDate('May 24');
      setAssigneeId(team[0]?.id ?? 'm1');
      setProjectId(projects[0]?.id ?? 'p1');
      setSubtasks([]);
    }
    setNewSubtask('');
    setError(null);
  }, [open, initialTask, defaultStatus, projects, team]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    if (!dueDate.trim()) {
      setError('Due date is required.');
      return;
    }
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate.trim(),
        assigneeId,
        projectId,
        subtasks,
      },
      initialTask?.id
    );
    onClose();
  };

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `st_${Date.now()}`, title: newSubtask.trim(), done: false },
    ]);
    setNewSubtask('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialTask ? 'Edit Task' : 'Create New Task'}
      subtitle={
        initialTask
          ? 'Update task status, assignee, priority, or checklist items.'
          : 'Add a task directly to your DashboardAlba board.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="task-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Task Title
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., Launch Q3 beta onboarding"
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-[#0F766E] focus:outline-none text-sm text-slate-900"
          />
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Description
          </label>
          <textarea
            id="task-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline acceptance criteria or deliverables..."
            className="w-full p-3 rounded-xl border border-slate-200 focus:border-[#0F766E] focus:outline-none text-sm text-slate-900 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="task-status"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Status Column
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-priority"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-project"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Project
            </label>
            <select
              id="task-project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-assignee"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Assignee
            </label>
            <select
              id="task-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
            >
              {team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="task-due" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Due Date
          </label>
          <input
            id="task-due"
            type="text"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            placeholder="May 24"
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-[#0F766E] focus:outline-none text-sm text-slate-900"
          />
        </div>

        {/* Subtasks Checklist */}
        <div className="pt-1">
          <span className="block text-xs font-semibold text-slate-700 mb-2">
            Checklist ({subtasks.filter((s) => s.done).length}/{subtasks.length})
          </span>
          <div className="space-y-1.5 mb-2">
            {subtasks.map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100"
              >
                <button
                  type="button"
                  onClick={() =>
                    setSubtasks((prev) =>
                      prev.map((item) =>
                        item.id === st.id ? { ...item, done: !item.done } : item
                      )
                    )
                  }
                  className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-md flex items-center justify-center border shrink-0 ${
                      st.done
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {st.done && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-xs truncate ${
                      st.done ? 'line-through text-slate-400' : 'text-slate-700'
                    }`}
                  >
                    {st.title}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Remove subtask ${st.title}`}
                  onClick={() =>
                    setSubtasks((prev) => prev.filter((item) => item.id !== st.id))
                  }
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Add checklist item..."
              aria-label="New checklist item"
              className="flex-1 h-9 px-3 rounded-xl border border-slate-200 text-xs focus:border-[#0F766E] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddSubtask}
              className="px-3 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-3">
          {initialTask && onDelete ? (
            <button
              type="button"
              onClick={() => {
                onDelete(initialTask.id);
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Task</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold cursor-pointer shadow-xs"
            >
              {initialTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
