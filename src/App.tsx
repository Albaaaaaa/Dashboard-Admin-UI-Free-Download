import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar as CalendarIcon,
  ChevronDown,
  Download,
  FolderKanban,
  Home,
  Layers,
  Plus,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { DATE_RANGE_OPTIONS } from './data/seedData';
import { useDashboardStore } from './hooks/useDashboardStore';
import type { DateRangeKey, NavSection, Project, Task, TaskStatus } from './types/dashboard';
import { computeDashboardKpis } from './utils/dashboardMetrics';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { KpiRow } from './components/dashboard/KpiRow';
import { ProjectProgressCard } from './components/dashboard/ProjectProgressCard';
import { TasksOverviewDonut } from './components/dashboard/TasksOverviewDonut';
import { ThisWeekCard } from './components/dashboard/ThisWeekCard';
import { TeamMembersCard } from './components/dashboard/TeamMembersCard';
import { TasksActivityChart } from './components/dashboard/TasksActivityChart';
import { KanbanBoard } from './components/dashboard/KanbanBoard';
import { TaskModal } from './components/modals/TaskModal';
import { ProjectModal } from './components/modals/ProjectModal';
import { UpgradeProModal } from './components/modals/UpgradeProModal';
import { ProjectsView } from './components/views/ProjectsView';
import { TasksView } from './components/views/TasksView';
import { CalendarView } from './components/views/CalendarView';
import { TimeTrackingView } from './components/views/TimeTrackingView';
import { ReportsView } from './components/views/ReportsView';
import { DeepResearchView } from './components/views/DeepResearchView';
import { ComponentsLibraryView } from './components/views/ComponentsLibraryView';
import {
  ClientsView,
  DocumentsView,
  SettingsView,
  TeamView,
} from './components/views/WorkspaceViews';
import {
  Breadcrumbs,
  CommandPalette,
  ConfirmDialog,
  ToastProvider,
  useToast,
  type CommandItem,
} from './components/ui';

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  tasks: 'Tasks',
  kanban: 'Workflow Board',
  calendar: 'Calendar',
  'time-tracking': 'Time Tracking',
  reports: 'Reports',
  'deep-research': 'Deep Research',
  team: 'Team',
  clients: 'Clients',
  documents: 'Documents',
  components: 'UI Kit',
  settings: 'Settings',
};

function DashboardShell() {
  const { pushToast } = useToast();
  const {
    state,
    addTask,
    updateTask,
    moveTaskStatus,
    deleteTask,
    addProject,
    updateProject,
    deleteProject,
    addEvent,
    deleteEvent,
    updateMemberStatus,
    addMember,
    addTimeLog,
    deleteTimeLog,
    addClient,
    addDocument,
    deleteDocument,
    markNotificationRead,
    markAllNotificationsRead,
    saveResearchSession,
    updateSettings,
    resetDemoData,
  } = useDashboardStore();

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeKey>('may_2025');
  const [tasksPresetFilter, setTasksPresetFilter] = useState<TaskStatus | 'all'>('all');

  // Modals & Overlays
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskDefaultStatus, setNewTaskDefaultStatus] = useState<TaskStatus>('todo');

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Global Cmd/Ctrl + K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentUser = useMemo(() => {
    const base = state.team[0];
    return {
      ...base,
      name: state.settings.userName || base.name,
    };
  }, [state.team, state.settings.userName]);

  const kpis = useMemo(
    () => computeDashboardKpis(state.projects, state.tasks, state.team, dateRange),
    [state.projects, state.tasks, state.team, dateRange]
  );

  const handleOpenAddTask = (status: TaskStatus) => {
    setEditingTask(null);
    setNewTaskDefaultStatus(status);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setNewTaskDefaultStatus(task.status);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id'>, existingId?: string) => {
    if (existingId) {
      updateTask(existingId, taskData);
      pushToast({
        tone: 'success',
        title: 'Task updated',
        description: `"${taskData.title}" has been saved.`,
      });
    } else {
      addTask(taskData);
      pushToast({
        tone: 'success',
        title: 'Task created',
        description: `"${taskData.title}" added to your workflow board.`,
      });
    }
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
    pushToast({ tone: 'info', title: 'Task removed' });
  };

  const handleOpenAddProject = () => {
    setEditingProject(null);
    setProjectModalOpen(true);
  };

  const handleOpenEditProject = (project: Project) => {
    setEditingProject(project);
    setProjectModalOpen(true);
  };

  const handleSaveProject = (projectData: Omit<Project, 'id'>, existingId?: string) => {
    if (existingId) {
      updateProject(existingId, projectData);
      pushToast({
        tone: 'success',
        title: 'Project updated',
        description: `"${projectData.name}" progress saved.`,
      });
    } else {
      addProject(projectData);
      pushToast({
        tone: 'success',
        title: 'Project created',
        description: `"${projectData.name}" added to DashboardAlba.`,
      });
    }
  };

  const handleDeleteProject = (projectId: string) => {
    deleteProject(projectId);
    pushToast({ tone: 'info', title: 'Project removed' });
  };

  const handleExportWorkspaceJson = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dashboardalba-workspace-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      tone: 'success',
      title: 'Workspace exported',
      description: 'Saved dashboardalba-workspace-backup.json',
    });
  };

  const handleConfirmReset = () => {
    resetDemoData();
    pushToast({
      tone: 'info',
      title: 'Demo workspace restored',
      description: 'All projects, tasks, and Sir Alba defaults have been reset.',
    });
  };

  const commandItems: CommandItem[] = useMemo(
    () => [
      {
        id: 'cmd-new-task',
        group: 'Quick Actions',
        label: 'Create New Task',
        hint: 'Board',
        icon: <Plus className="w-3.5 h-3.5" />,
        onRun: () => handleOpenAddTask('todo'),
      },
      {
        id: 'cmd-new-project',
        group: 'Quick Actions',
        label: 'Create New Project',
        hint: 'Portfolio',
        icon: <Briefcase className="w-3.5 h-3.5" />,
        onRun: handleOpenAddProject,
      },
      {
        id: 'cmd-export',
        group: 'Quick Actions',
        label: 'Export Workspace Backup (JSON)',
        hint: 'Download',
        icon: <Download className="w-3.5 h-3.5" />,
        onRun: handleExportWorkspaceJson,
      },
      {
        id: 'cmd-reset',
        group: 'Quick Actions',
        label: 'Reset Demo Workspace',
        hint: 'Confirm',
        icon: <RotateCcw className="w-3.5 h-3.5" />,
        onRun: () => setResetConfirmOpen(true),
      },
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        label: 'Go to Dashboard',
        hint: 'Overview',
        icon: <Home className="w-3.5 h-3.5" />,
        onRun: () => setActiveSection('dashboard'),
      },
      {
        id: 'nav-kanban',
        group: 'Navigation',
        label: 'Go to Workflow Board',
        hint: 'Kanban',
        icon: <FolderKanban className="w-3.5 h-3.5" />,
        onRun: () => setActiveSection('kanban'),
      },
      {
        id: 'nav-components',
        group: 'Navigation',
        label: 'Open UI Component Kit',
        hint: 'Small Components',
        icon: <Layers className="w-3.5 h-3.5" />,
        onRun: () => setActiveSection('components'),
      },
      {
        id: 'nav-settings',
        group: 'Navigation',
        label: 'Workspace Settings',
        hint: 'Sir Alba',
        icon: <Settings className="w-3.5 h-3.5" />,
        onRun: () => setActiveSection('settings'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state]
  );

  const displayName = state.settings.userName || 'Sir Alba';

  return (
    <div className="min-h-screen flex bg-[#F7F7F5] text-[#14191A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec === 'tasks') setTasksPresetFilter('all');
        }}
        onOpenUpgrade={() => setUpgradeModalOpen(true)}
        planTier={state.settings.planTier}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          currentUser={currentUser}
          userRole={state.settings.userRole}
          projects={state.projects}
          tasks={state.tasks}
          team={state.team}
          clients={state.clients}
          documents={state.documents}
          notifications={state.notifications}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectSection={setActiveSection}
          onSelectTask={handleOpenEditTask}
          onSelectProject={handleOpenEditProject}
          onMarkNotificationRead={markNotificationRead}
          onMarkAllNotificationsRead={markAllNotificationsRead}
          onExportWorkspace={handleExportWorkspaceJson}
          onResetDemoData={() => setResetConfirmOpen(true)}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activeSection !== 'dashboard' && (
            <div className="mb-4">
              <Breadcrumbs
                items={[
                  { label: 'DashboardAlba', onClick: () => setActiveSection('dashboard') },
                  { label: SECTION_LABELS[activeSection] },
                ]}
              />
            </div>
          )}

          {activeSection === 'dashboard' && (
            <div className="space-y-5">
              {/* Minimalist Editorial Greeting + Date Range Picker Row */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
                <div>
                  <h1 className="font-display text-[23px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#14191A]">
                    Good morning, {displayName}
                  </h1>
                  <p className="text-[13px] text-[#666E6C] mt-0.5">
                    Workspace overview, active velocity, and team cadence across DashboardAlba.
                  </p>
                </div>

                <div className="relative inline-flex items-center self-start sm:self-auto">
                  <CalendarIcon
                    className="w-3.5 h-3.5 text-[#5E6664] absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    aria-label="Dashboard date range"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
                    className="appearance-none h-9 pl-9 pr-9 rounded-lg bg-white border border-[#E2E2DC] shadow-[0_1px_2px_rgba(20,25,26,0.03)] text-xs font-semibold text-[#1E2425] hover:border-[#C9CBC5] focus:border-[#0F766E] focus:outline-none cursor-pointer"
                  >
                    {DATE_RANGE_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-3.5 h-3.5 text-[#787F7D] absolute right-3 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Row 1: 4 Architectural KPI Cards */}
              <KpiRow kpis={kpis} onSelectSection={setActiveSection} />

              {/* Row 2: Analytics Spotlight — Tasks Activity (7 cols) | Tasks Overview Split Donut (5 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                <div className="lg:col-span-7 flex flex-col [&>section]:flex-1">
                  <TasksActivityChart />
                </div>
                <div className="lg:col-span-5 flex flex-col [&>section]:flex-1">
                  <TasksOverviewDonut
                    kpis={kpis}
                    onSelectStatusFilter={(status) => {
                      setTasksPresetFilter(status);
                      setActiveSection('tasks');
                    }}
                  />
                </div>
              </div>

              {/* Row 3: Balanced 3-Column Bento — Project Progress (4) | This Week (4) | Team Members (4) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                <div className="lg:col-span-4 flex flex-col [&>section]:flex-1">
                  <ProjectProgressCard
                    projects={state.projects}
                    onViewAll={() => setActiveSection('projects')}
                    onSelectProject={handleOpenEditProject}
                  />
                </div>
                <div className="lg:col-span-4 flex flex-col [&>section]:flex-1">
                  <ThisWeekCard
                    events={state.events}
                    team={state.team}
                    onViewCalendar={() => setActiveSection('calendar')}
                  />
                </div>
                <div className="lg:col-span-4 flex flex-col [&>section]:flex-1">
                  <TeamMembersCard
                    team={state.team}
                    onViewAll={() => setActiveSection('team')}
                    onCycleMemberStatus={updateMemberStatus}
                  />
                </div>
              </div>

              {/* Row 4: Minimalist Workflow Kanban Board */}
              <KanbanBoard
                tasks={state.tasks}
                team={state.team}
                embedded
                onViewFullBoard={() => setActiveSection('kanban')}
                onAddTask={handleOpenAddTask}
                onSelectTask={handleOpenEditTask}
                onMoveTask={moveTaskStatus}
              />
            </div>
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              projects={state.projects}
              team={state.team}
              onCreateProject={handleOpenAddProject}
              onSelectProject={handleOpenEditProject}
              onUpdateProjectProgress={(id, progress) => updateProject(id, { progress })}
            />
          )}

          {activeSection === 'tasks' && (
            <TasksView
              key={tasksPresetFilter}
              tasks={state.tasks}
              projects={state.projects}
              team={state.team}
              initialStatusFilter={tasksPresetFilter}
              onAddTask={handleOpenAddTask}
              onSelectTask={handleOpenEditTask}
              onMoveTask={moveTaskStatus}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeSection === 'kanban' && (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#14191A] tracking-tight">
                  Workflow Board
                </h1>
                <p className="text-sm text-[#666E6C] mt-0.5">
                  Drag cards across workflow stages or use quick-move arrows to update progress.
                </p>
              </div>
              <KanbanBoard
                tasks={state.tasks}
                team={state.team}
                onAddTask={handleOpenAddTask}
                onSelectTask={handleOpenEditTask}
                onMoveTask={moveTaskStatus}
              />
            </div>
          )}

          {activeSection === 'calendar' && (
            <CalendarView
              events={state.events}
              team={state.team}
              onAddEvent={addEvent}
              onDeleteEvent={deleteEvent}
            />
          )}

          {activeSection === 'time-tracking' && (
            <TimeTrackingView
              projects={state.projects}
              team={state.team}
              timeLogs={state.timeLogs}
              onAddTimeLog={addTimeLog}
              onDeleteTimeLog={deleteTimeLog}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              projects={state.projects}
              tasks={state.tasks}
              team={state.team}
              onExportJson={handleExportWorkspaceJson}
            />
          )}

          {activeSection === 'deep-research' && (
            <DeepResearchView
              history={state.researchHistory}
              onSaveHistory={saveResearchSession}
            />
          )}

          {activeSection === 'team' && (
            <TeamView
              team={state.team}
              onUpdateStatus={updateMemberStatus}
              onAddMember={addMember}
            />
          )}

          {activeSection === 'clients' && (
            <ClientsView clients={state.clients} onAddClient={addClient} />
          )}

          {activeSection === 'documents' && (
            <DocumentsView
              documents={state.documents}
              projects={state.projects}
              team={state.team}
              onAddDocument={addDocument}
              onDeleteDocument={deleteDocument}
            />
          )}

          {activeSection === 'components' && (
            <ComponentsLibraryView
              team={state.team}
              onOpenCommandPalette={() => setCommandOpen(true)}
              onNavigateSection={setActiveSection}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={state.settings}
              onUpdateSettings={(partial) => {
                updateSettings(partial);
                pushToast({
                  tone: 'success',
                  title: 'Settings saved',
                  description: 'Workspace preferences updated.',
                });
              }}
              onExportWorkspace={handleExportWorkspaceJson}
              onResetDemoData={() => setResetConfirmOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Global Modals & Overlays */}
      <TaskModal
        open={taskModalOpen}
        initialTask={editingTask}
        defaultStatus={newTaskDefaultStatus}
        projects={state.projects}
        team={state.team}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      <ProjectModal
        open={projectModalOpen}
        initialProject={editingProject}
        team={state.team}
        onClose={() => setProjectModalOpen(false)}
        onSave={handleSaveProject}
        onDelete={handleDeleteProject}
      />

      <UpgradeProModal
        open={upgradeModalOpen}
        currentTier={state.settings.planTier}
        onClose={() => setUpgradeModalOpen(false)}
        onSelectTier={(tier) => {
          updateSettings({ planTier: tier });
          pushToast({
            tone: 'success',
            title: `Switched to ${tier} plan`,
            description: 'Workspace tier updated immediately.',
          });
        }}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        commands={commandItems}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Demo Data"
        description="This will restore DashboardAlba's default projects, tasks, events, and Sir Alba workspace settings. Any local edits will be replaced."
        confirmLabel="Reset Workspace"
        destructive
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <DashboardShell />
    </ToastProvider>
  );
}
