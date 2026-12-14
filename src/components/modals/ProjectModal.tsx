import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { Project, ProjectColor, TeamMember } from '../../types/dashboard';
import { Modal } from '../ui/Modal';

interface ProjectModalProps {
  open: boolean;
  initialProject: Project | null;
  team: TeamMember[];
  onClose: () => void;
  onSave: (projectData: Omit<Project, 'id'>, existingId?: string) => void;
  onDelete?: (projectId: string) => void;
}

export function ProjectModal({
  open,
  initialProject,
  team,
  onClose,
  onSave,
  onDelete,
}: ProjectModalProps) {
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState('Web Experience');
  const [progress, setProgress] = useState(25);
  const [color, setColor] = useState<ProjectColor>('blue');
  const [status, setStatus] = useState<Project['status']>('Active');
  const [dueDate, setDueDate] = useState('Jun 20, 2025');
  const [budget, setBudget] = useState(40000);
  const [spent, setSpent] = useState(12000);
  const [leadId, setLeadId] = useState(team[0]?.id ?? 'm1');
  const [featured, setFeatured] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialProject) {
      setName(initialProject.name);
      setClient(initialProject.client);
      setCategory(initialProject.category);
      setProgress(initialProject.progress);
      setColor(initialProject.color);
      setStatus(initialProject.status);
      setDueDate(initialProject.dueDate);
      setBudget(initialProject.budget);
      setSpent(initialProject.spent);
      setLeadId(initialProject.leadId);
      setFeatured(initialProject.featured);
    } else {
      setName('');
      setClient('');
      setCategory('Product Launch');
      setProgress(15);
      setColor('blue');
      setStatus('Active');
      setDueDate('Jun 24, 2025');
      setBudget(45000);
      setSpent(8000);
      setLeadId(team[0]?.id ?? 'm1');
      setFeatured(true);
    }
    setError(null);
  }, [open, initialProject, team]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (!client.trim()) {
      setError('Client name is required.');
      return;
    }
    onSave(
      {
        name: name.trim(),
        client: client.trim(),
        category: category.trim() || 'General',
        progress: Math.min(100, Math.max(0, Number(progress) || 0)),
        color,
        status,
        dueDate: dueDate.trim() || 'Jun 30, 2025',
        budget: Math.max(0, Number(budget) || 0),
        spent: Math.max(0, Number(spent) || 0),
        leadId,
        featured,
      },
      initialProject?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialProject ? 'Project Details' : 'Create New Project'}
      subtitle="Configure milestones, progress percentage, budget, and project lead."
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="proj-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Project Name
            </label>
            <input
              id="proj-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Customer Portal v2"
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-[#0F766E] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label htmlFor="proj-client" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Client
            </label>
            <input
              id="proj-client"
              type="text"
              value={client}
              onChange={(e) => {
                setClient(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Northstar Commerce"
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-[#0F766E] focus:outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="proj-progress" className="text-xs font-semibold text-slate-700">
              Completion Progress
            </label>
            <span className="text-xs font-bold text-[#0F766E] tabular-nums">{progress}%</span>
          </div>
          <input
            id="proj-progress"
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="w-full accent-[#0F766E] cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="proj-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Status
            </label>
            <select
              id="proj-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Project['status'])}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm focus:border-[#0F766E] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="At Risk">At Risk</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label htmlFor="proj-color" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Color Accent
            </label>
            <select
              id="proj-color"
              value={color}
              onChange={(e) => setColor(e.target.value as ProjectColor)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm focus:border-[#0F766E] focus:outline-none"
            >
              <option value="blue">Forest Teal</option>
              <option value="purple">Slate</option>
              <option value="green">Sage</option>
              <option value="orange">Terracotta</option>
            </select>
          </div>

          <div>
            <label htmlFor="proj-lead" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Project Lead
            </label>
            <select
              id="proj-lead"
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm focus:border-[#0F766E] focus:outline-none"
            >
              {team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="proj-due" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Date
            </label>
            <input
              id="proj-due"
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="proj-budget" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Budget ($)
            </label>
            <input
              id="proj-budget"
              type="number"
              min={0}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="proj-spent" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Spent ($)
            </label>
            <input
              id="proj-spent"
              type="number"
              min={0}
              value={spent}
              onChange={(e) => setSpent(Number(e.target.value))}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
          />
          <span>Pin to Dashboard Project Progress widget</span>
        </label>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          {initialProject && onDelete ? (
            <button
              type="button"
              onClick={() => {
                onDelete(initialProject.id);
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Project</span>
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
              {initialProject ? 'Save Project' : 'Create Project'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
