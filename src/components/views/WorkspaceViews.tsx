import { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  FileText,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  ClientAccount,
  MemberStatus,
  Project,
  TeamMember,
  WorkspaceDocument,
  WorkspaceSettings,
} from '../../types/dashboard';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';

// ============================================================================
// TEAM VIEW
// ============================================================================
interface TeamViewProps {
  team: TeamMember[];
  onUpdateStatus: (id: string, status: MemberStatus) => void;
  onAddMember: (member: Omit<TeamMember, 'id'>) => void;
}

export function TeamView({ team, onUpdateStatus, onAddMember }: TeamViewProps) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      setError('Full name and role are required.');
      return;
    }
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

    onAddMember({
      name: name.trim(),
      role: role.trim(),
      department,
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@dashboardalba.io`,
      status: 'Online',
      initials: initials || 'TM',
      avatarBg: '#DBEAFE',
      utilization: 60,
      tasksCompleted: 0,
    });
    setName('');
    setRole('');
    setEmail('');
    setError(null);
    setInviteOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {team.length} active members across Product, Design, Engineering, QA, and Growth.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {team.map((member) => (
          <div
            key={member.id}
            className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <Avatar member={member} size="lg" />
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 truncate">{member.name}</h2>
                <p className="text-xs text-slate-500 truncate">{member.role}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">{member.department}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status</span>
                <select
                  aria-label={`Presence status for ${member.name}`}
                  value={member.status}
                  onChange={(e) => onUpdateStatus(member.id, e.target.value as MemberStatus)}
                  className="h-7 px-2 rounded-lg border border-slate-200 bg-white text-[11.5px] font-semibold text-slate-700"
                >
                  <option value="Online">Online</option>
                  <option value="In a meeting">In a meeting</option>
                  <option value="Away">Away</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11.5px] mb-1">
                  <span className="text-slate-500">Capacity</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {member.utilization}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F766E]"
                    style={{ width: `${member.utilization}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1 truncate">
                  <Mail className="w-3 h-3 shrink-0" />
                  <span className="truncate">{member.email}</span>
                </span>
                <span className="font-semibold text-slate-700 tabular-nums shrink-0 ml-2">
                  {member.tasksCompleted} done
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        subtitle="Add a collaborator to your DashboardAlba workspace."
      >
        <form onSubmit={handleInvite} noValidate className="space-y-3.5">
          {error && (
            <div role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="mem-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="mem-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Alex Rivera"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="mem-role" className="block text-xs font-semibold text-slate-700 mb-1">
                Role
              </label>
              <input
                id="mem-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Product Designer"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="mem-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                Department
              </label>
              <select
                id="mem-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option value="Product">Product</option>
                <option value="Design">Design</option>
                <option value="Engineering">Engineering</option>
                <option value="Quality">Quality</option>
                <option value="Growth">Growth</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="mem-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Work Email
            </label>
            <input
              id="mem-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex.rivera@dashboardalba.io"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              Send Invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// CLIENTS VIEW
// ============================================================================
interface ClientsViewProps {
  clients: ClientAccount[];
  onAddClient: (client: Omit<ClientAccount, 'id'>) => void;
}

export function ClientsView({ clients, onAddClient }: ClientsViewProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [industry, setIndustry] = useState('SaaS');
  const [contractValue, setContractValue] = useState(65000);
  const [error, setError] = useState<string | null>(null);

  const totalRetainer = clients.reduce((sum, c) => sum + c.contractValue, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !contactName.trim()) {
      setError('Company name and primary contact are required.');
      return;
    }
    onAddClient({
      company: company.trim(),
      contactName: contactName.trim(),
      email: email.trim() || 'contact@client.com',
      industry: industry.trim() || 'Technology',
      activeProjects: 1,
      contractValue: Math.max(0, Number(contractValue) || 0),
      status: 'Onboarding',
      lastContact: 'Just now',
    });
    setCompany('');
    setContactName('');
    setEmail('');
    setError(null);
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {clients.length} accounts · Total active contract value{' '}
            <span className="font-semibold text-slate-800 tabular-nums">
              ${totalRetainer.toLocaleString()}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Client</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFBFD] text-slate-500 font-semibold">
                <th className="py-3 px-5">Client Account</th>
                <th className="py-3 px-4">Primary Contact</th>
                <th className="py-3 px-4">Industry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Contract Value</th>
                <th className="py-3 px-5 text-right">Last Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-[#F7F7F5]">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-[#E9F5F3] text-[#0F766E] flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">{client.company}</div>
                        <div className="text-[11px] text-slate-400">
                          {client.activeProjects} active projects
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-800">{client.contactName}</div>
                    <div className="text-[11px] text-slate-400">{client.email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{client.industry}</td>
                  <td className="py-3.5 px-4 font-semibold">
                    <span
                      className={
                        client.status === 'Active'
                          ? 'text-emerald-600'
                          : client.status === 'Renewal'
                            ? 'text-amber-600'
                            : 'text-[#0F766E]'
                      }
                    >
                      {client.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                    ${client.contractValue.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-5 text-right text-slate-500 whitespace-nowrap">
                    {client.lastContact}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Client Account"
        subtitle="Create a new client record linked to your DashboardAlba portfolio."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {error && (
            <div role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="cli-company" className="block text-xs font-semibold text-slate-700 mb-1">
              Company Name
            </label>
            <input
              id="cli-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g., Meridian Robotics"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cli-contact" className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Contact
              </label>
              <input
                id="cli-contact"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g., Elena Brooks"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="cli-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@meridian.io"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cli-industry" className="block text-xs font-semibold text-slate-700 mb-1">
                Industry
              </label>
              <input
                id="cli-industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-val" className="block text-xs font-semibold text-slate-700 mb-1">
                Contract Value ($)
              </label>
              <input
                id="cli-val"
                type="number"
                min={0}
                value={contractValue}
                onChange={(e) => setContractValue(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              Save Client
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// DOCUMENTS VIEW
// ============================================================================
interface DocumentsViewProps {
  documents: WorkspaceDocument[];
  projects: Project[];
  team: TeamMember[];
  onAddDocument: (doc: Omit<WorkspaceDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
}

export function DocumentsView({
  documents,
  projects,
  team,
  onAddDocument,
  onDeleteDocument,
}: DocumentsViewProps) {
  const [category, setCategory] = useState<'All' | WorkspaceDocument['category']>('All');
  const [query, setQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState<WorkspaceDocument | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [docCategory, setDocCategory] = useState<WorkspaceDocument['category']>('Specs');
  const [projectId, setProjectId] = useState(projects[0]?.id ?? 'p1');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState<string | null>(null);

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (q && !d.title.toLowerCase().includes(q) && !d.summary.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [documents, category, query]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Document title is required.');
      return;
    }
    onAddDocument({
      title: title.trim(),
      category: docCategory,
      projectId,
      ownerId: team[0]?.id ?? 'm1',
      updatedAt: 'May 14, 2025',
      size: '1.4 MB',
      summary: summary.trim() || 'Uploaded to DashboardAlba Documents workspace.',
    });
    setTitle('');
    setSummary('');
    setError(null);
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Centralized repository for architecture specs, design kits, client contracts, and reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Document</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E6E6E2] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents..."
            aria-label="Search documents"
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F7F7F5] text-xs"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F7F7F5] rounded-xl overflow-x-auto">
          {(['All', 'Design', 'Specs', 'Contracts', 'Reports'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                category === cat ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((doc) => {
          const project = projectMap.get(doc.projectId);
          const owner = memberMap.get(doc.ownerId);
          return (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-[#E9F5F3] text-[#0F766E] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteDocument(doc.id)}
                    aria-label={`Delete document ${doc.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="mt-3 text-left text-sm font-bold text-slate-900 hover:text-[#0F766E] transition-colors cursor-pointer block"
                >
                  {doc.title}
                </button>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {doc.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {doc.category} · {project?.name ?? 'Workspace'}
                </span>
                <span className="tabular-nums">
                  {owner?.initials} · {doc.size}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? 'Document'}
        subtitle={
          previewDoc ? `${previewDoc.category} · Updated ${previewDoc.updatedAt} · ${previewDoc.size}` : undefined
        }
      >
        {previewDoc && (
          <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
            <p>{previewDoc.summary}</p>
            <div className="p-4 rounded-xl bg-[#F7F7F5] border border-slate-100 text-xs text-slate-500">
              Linked Project:{' '}
              <strong className="text-slate-800">
                {projectMap.get(previewDoc.projectId)?.name ?? 'General'}
              </strong>{' '}
              · Owner:{' '}
              <strong className="text-slate-800">
                {memberMap.get(previewDoc.ownerId)?.name ?? 'Sir Alba'}
              </strong>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Workspace Document"
        subtitle="Attach a new specification, design guide, or contract summary."
      >
        <form onSubmit={handleAdd} noValidate className="space-y-3.5">
          {error && (
            <div role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="doc-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Document Title
            </label>
            <input
              id="doc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q3 Mobile Release Checklist"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="doc-cat" className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="doc-cat"
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value as WorkspaceDocument['category'])}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option value="Specs">Specs</option>
                <option value="Design">Design</option>
                <option value="Contracts">Contracts</option>
                <option value="Reports">Reports</option>
              </select>
            </div>
            <div>
              <label htmlFor="doc-proj" className="block text-xs font-semibold text-slate-700 mb-1">
                Project
              </label>
              <select
                id="doc-proj"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="doc-sum" className="block text-xs font-semibold text-slate-700 mb-1">
              Summary
            </label>
            <textarea
              id="doc-sum"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Key notes or links covered in this document..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              Save Document
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// SETTINGS VIEW
// ============================================================================
interface SettingsViewProps {
  settings: WorkspaceSettings;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onExportWorkspace: () => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportWorkspace,
  onResetDemoData,
}: SettingsViewProps) {
  const [form, setForm] = useState(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(form);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Workspace Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your profile, notifications, Kanban WIP limits, and workspace backup controls.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-ws" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Workspace Name
            </label>
            <input
              id="set-ws"
              type="text"
              value={form.workspaceName}
              onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-tz" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Timezone
            </label>
            <input
              id="set-tz"
              type="text"
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-user" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Admin Display Name
            </label>
            <input
              id="set-user"
              type="text"
              value={form.userName}
              onChange={(e) => setForm({ ...form, userName: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-role" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Role Title
            </label>
            <input
              id="set-role"
              type="text"
              value={form.userRole}
              onChange={(e) => setForm({ ...form, userRole: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Notifications & Board Preferences</h2>
          <label className="flex items-center justify-between gap-4 text-xs text-slate-700 cursor-pointer">
            <span>Daily project progress digest email</span>
            <input
              type="checkbox"
              checked={form.emailDigest}
              onChange={(e) => setForm({ ...form, emailDigest: e.target.checked })}
              className="rounded border-slate-300 text-[#0F766E]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 text-xs text-slate-700 cursor-pointer">
            <span>Upcoming deadline reminders (24h prior)</span>
            <input
              type="checkbox"
              checked={form.taskReminders}
              onChange={(e) => setForm({ ...form, taskReminders: e.target.checked })}
              className="rounded border-slate-300 text-[#0F766E]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 text-xs text-slate-700 cursor-pointer">
            <span>Weekly executive velocity summary</span>
            <input
              type="checkbox"
              checked={form.weeklySummary}
              onChange={(e) => setForm({ ...form, weeklySummary: e.target.checked })}
              className="rounded border-slate-300 text-[#0F766E]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportWorkspace}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Backup</span>
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="px-3.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="text-xs font-semibold text-emerald-600">Settings saved</span>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
