import { useState } from 'react';
import {
  Bell,
  Copy,
  Download,
  Edit3,
  FolderOpen,
  LayoutGrid,
  List,
  Mail,
  PanelRightOpen,
  Plus,
  Search,
  Send,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type { NavSection, TeamMember } from '../../types/dashboard';
import {
  Accordion,
  ActivityTimeline,
  AlertBanner,
  Avatar,
  AvatarStack,
  Breadcrumbs,
  Button,
  ButtonGroup,
  CheckboxField,
  CircularProgress,
  ConfirmDialog,
  CopyField,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyState,
  FileDropzone,
  IconButton,
  KeyValueList,
  LinearProgress,
  MiniStatCard,
  NumberStepper,
  Pagination,
  RadioGroup,
  SelectField,
  SkeletonCard,
  SkeletonLine,
  SliderField,
  StatusIndicator,
  Stepper,
  SwitchToggle,
  Tabs,
  TagInput,
  TextField,
  TextareaField,
  Tooltip,
  useToast,
  type UploadedFileItem,
} from '../ui';

type ComponentCategory = 'all' | 'buttons' | 'forms' | 'feedback' | 'navigation' | 'data';

const CATEGORY_TABS: { id: ComponentCategory; label: string }[] = [
  { id: 'all', label: 'All Components' },
  { id: 'buttons', label: 'Buttons & Actions' },
  { id: 'forms', label: 'Form Controls' },
  { id: 'feedback', label: 'Feedback & Overlays' },
  { id: 'navigation', label: 'Navigation & Layout' },
  { id: 'data', label: 'Data & Micro-Widgets' },
];

interface ComponentsLibraryViewProps {
  team: TeamMember[];
  onOpenCommandPalette: () => void;
  onNavigateSection: (section: NavSection) => void;
}

export function ComponentsLibraryView({
  team,
  onOpenCommandPalette,
  onNavigateSection,
}: ComponentsLibraryViewProps) {
  const { pushToast } = useToast();

  // Category filter
  const [category, setCategory] = useState<ComponentCategory>('all');

  // Buttons & Actions state
  const [savingDemo, setSavingDemo] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Form Controls state
  const [workspaceSlug, setWorkspaceSlug] = useState('dashboard-alba');
  const [emailInput, setEmailInput] = useState('sir.alba@dashboardalba.io');
  const [region, setRegion] = useState('jakarta');
  const [notes, setNotes] = useState('Prepare Q2 architecture notes for Sir Alba.');
  const [autoSync, setAutoSync] = useState(true);
  const [compactDensity, setCompactDensity] = useState(false);
  const [requireReview, setRequireReview] = useState(true);
  const [digestCadence, setDigestCadence] = useState<'daily' | 'weekly'>('daily');
  const [capacity, setCapacity] = useState(72);
  const [sprintDays, setSprintDays] = useState(14);
  const [tags, setTags] = useState<string[]>(['Design System', 'Minimalist', 'Q2 Launch']);

  // Feedback & Overlays state
  const [showInfoBanner, setShowInfoBanner] = useState(true);
  const [showWarningBanner, setShowWarningBanner] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showSkeletons, setShowSkeletons] = useState(true);

  // Navigation state
  const [demoTab, setDemoTab] = useState<'overview' | 'members' | 'billing'>('overview');
  const [page, setPage] = useState(2);
  const [activeStep, setActiveStep] = useState(1);

  // Data state
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([
    { id: 'f1', name: 'alba-brand-tokens.json', size: 18420 },
    { id: 'f2', name: 'q2-executive-brief.pdf', size: 1428000 },
  ]);

  const showSection = (target: Exclude<ComponentCategory, 'all'>) =>
    category === 'all' || category === target;

  const triggerLoadingDemo = () => {
    setSavingDemo(true);
    window.setTimeout(() => {
      setSavingDemo(false);
      pushToast({
        tone: 'success',
        title: 'Changes synced',
        description: 'Workspace configuration updated cleanly.',
      });
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Header + Segmented Category Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#14191A] tracking-tight">
            UI Component Kit
          </h1>
          <p className="text-sm text-[#666E6C] mt-0.5">
            Complete library of reusable small primitives built for DashboardAlba — all live and
            ready to drop into any screen.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Search className="w-3.5 h-3.5" />}
            onClick={onOpenCommandPalette}
          >
            Command Palette (⌘K)
          </Button>
          <Button
            variant="accent"
            size="sm"
            leftIcon={<Bell className="w-3.5 h-3.5" />}
            onClick={() =>
              pushToast({
                tone: 'info',
                title: 'UI Kit Ready',
                description: 'Every micro-component is exported from src/components/ui.',
              })
            }
          >
            Test Toast
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <Tabs
        variant="segmented"
        tabs={CATEGORY_TABS}
        activeTab={category}
        onChange={setCategory}
      />

      {/* 1. Buttons & Actions */}
      {showSection('buttons') && (
        <section
          aria-label="Buttons and Actions"
          className="bg-white rounded-xl border border-[#E6E6E2] p-5 space-y-5"
        >
          <div className="pb-3 border-b border-[#F0F0EC]">
            <h2 className="text-[15px] font-bold text-[#14191A]">Buttons, Icon Actions & Menus</h2>
            <p className="text-xs text-[#787F7D] mt-0.5">
              Primary obsidian, forest teal accent, secondary outline, ghost, danger, loading state,
              button groups, tooltips, and dropdown action menus.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-[#5E6664]">Variants & States</div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() =>
                    pushToast({ tone: 'info', title: 'Primary action triggered' })
                  }
                >
                  Primary Action
                </Button>
                <Button
                  variant="accent"
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                  loading={savingDemo}
                  onClick={triggerLoadingDemo}
                >
                  {savingDemo ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() =>
                    pushToast({ tone: 'success', title: 'Export started', description: 'CSV prepared.' })
                  }
                >
                  Secondary
                </Button>
                <Button variant="ghost" onClick={() => onNavigateSection('dashboard')}>
                  Ghost Link
                </Button>
                <Button
                  variant="danger"
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={() => setConfirmOpen(true)}
                >
                  Delete
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button size="sm" variant="secondary">
                  Small (32px)
                </Button>
                <Button size="md" variant="secondary">
                  Medium (36px)
                </Button>
                <Button size="lg" variant="secondary">
                  Large (44px)
                </Button>
                <Button size="md" variant="primary" disabled>
                  Disabled
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-xs font-semibold text-[#5E6664]">
                Icon Buttons, Tooltips, Segmented Group & Action Menu
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Tooltip content="Filter records">
                  <IconButton
                    label="Filter records"
                    variant="secondary"
                    onClick={() => pushToast({ tone: 'info', title: 'Filter panel toggled' })}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </IconButton>
                </Tooltip>
                <Tooltip content="Workspace preferences">
                  <IconButton
                    label="Workspace preferences"
                    variant="accent"
                    onClick={() => onNavigateSection('settings')}
                  >
                    <Settings className="w-4 h-4" />
                  </IconButton>
                </Tooltip>
                <Tooltip content="Remove item">
                  <IconButton
                    label="Remove item"
                    variant="danger"
                    onClick={() => setConfirmOpen(true)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </IconButton>
                </Tooltip>

                <ButtonGroup
                  ariaLabel="Layout view switch"
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: 'grid', label: 'Grid', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
                    { value: 'list', label: 'List', icon: <List className="w-3.5 h-3.5" /> },
                  ]}
                />

                <DropdownMenu
                  label="Row Actions"
                  items={[
                    {
                      id: 'edit',
                      label: 'Edit record',
                      icon: <Edit3 className="w-3.5 h-3.5" />,
                      onSelect: () => pushToast({ tone: 'info', title: 'Edit mode opened' }),
                    },
                    {
                      id: 'copy',
                      label: 'Duplicate item',
                      icon: <Copy className="w-3.5 h-3.5" />,
                      onSelect: () => pushToast({ tone: 'success', title: 'Item duplicated' }),
                    },
                    {
                      id: 'remove',
                      label: 'Archive item',
                      icon: <Trash2 className="w-3.5 h-3.5" />,
                      destructive: true,
                      onSelect: () => setConfirmOpen(true),
                    },
                  ]}
                />
              </div>
              <p className="text-[11.5px] text-[#787F7D]">
                Active layout toggle: <span className="font-semibold text-[#14191A]">{viewMode}</span>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 2. Form Controls */}
      {showSection('forms') && (
        <section
          aria-label="Form Controls"
          className="bg-white rounded-xl border border-[#E6E6E2] p-5 space-y-5"
        >
          <div className="pb-3 border-b border-[#F0F0EC]">
            <h2 className="text-[15px] font-bold text-[#14191A]">Form Inputs & Selection Controls</h2>
            <p className="text-xs text-[#787F7D] mt-0.5">
              Text fields with clearable/error states, select dropdown, textarea counter, switch
              toggles, checkboxes, radio cards, range slider, number stepper, copy field, and tag
              editor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <div className="space-y-4">
              <TextField
                label="Workspace Handle"
                value={workspaceSlug}
                onChange={setWorkspaceSlug}
                clearable
                helperText="Used in shared portfolio URLs."
              />
              <TextField
                label="Contact Email"
                type="email"
                value={emailInput}
                onChange={setEmailInput}
                leftIcon={<Mail className="w-3.5 h-3.5" />}
                error={!emailInput.includes('@') ? 'Enter a valid email address.' : undefined}
              />
              <SelectField
                label="Primary Region"
                value={region}
                onChange={setRegion}
                options={[
                  { value: 'jakarta', label: 'Asia / Jakarta (WIB)' },
                  { value: 'singapore', label: 'Asia / Singapore (SGT)' },
                  { value: 'tokyo', label: 'Asia / Tokyo (JST)' },
                ]}
              />
              <TextareaField
                label="Release Note"
                value={notes}
                onChange={setNotes}
                maxLength={140}
              />
            </div>

            <div className="space-y-4">
              <div className="space-y-2.5 p-3.5 rounded-xl bg-[#FAF9F7] border border-[#EAEAE5]">
                <SwitchToggle
                  label="Auto-sync workspace"
                  description="Persist changes immediately across tabs."
                  checked={autoSync}
                  onChange={setAutoSync}
                />
                <Divider />
                <SwitchToggle
                  label="Compact table rows"
                  description="Reduce vertical row padding for dense data."
                  checked={compactDensity}
                  onChange={setCompactDensity}
                />
              </div>

              <CheckboxField
                label="Require peer review before Done"
                description="Tasks move through Review before archiving."
                checked={requireReview}
                onChange={setRequireReview}
              />

              <RadioGroup
                label="Executive Digest Frequency"
                name="digest-cadence"
                value={digestCadence}
                onChange={setDigestCadence}
                options={[
                  { value: 'daily', label: 'Daily Morning Brief', hint: 'Sent at 08:00 WIB' },
                  { value: 'weekly', label: 'Weekly Friday Rollup', hint: 'KPI summary & milestones' },
                ]}
              />
            </div>

            <div className="space-y-4">
              <SliderField
                label="Team Target Utilization"
                value={capacity}
                onChange={setCapacity}
                min={20}
                max={100}
                unit="%"
              />

              <NumberStepper
                label="Sprint Length (Days)"
                value={sprintDays}
                onChange={setSprintDays}
                min={5}
                max={30}
              />

              <CopyField
                label="Workspace Invite Link"
                value={`https://dashboardalba.io/invite/${workspaceSlug || 'alba'}`}
                onCopied={() =>
                  pushToast({
                    tone: 'success',
                    title: 'Invite link copied',
                    description: 'Ready to share with your team.',
                  })
                }
              />

              <TagInput label="Project Labels" tags={tags} onChange={setTags} />
            </div>
          </div>
        </section>
      )}

      {/* 3. Feedback & Overlays */}
      {showSection('feedback') && (
        <section
          aria-label="Feedback and Overlays"
          className="bg-white rounded-xl border border-[#E6E6E2] p-5 space-y-5"
        >
          <div className="pb-3 border-b border-[#F0F0EC]">
            <h2 className="text-[15px] font-bold text-[#14191A]">
              Feedback, Alerts, Overlays & Loading States
            </h2>
            <p className="text-xs text-[#787F7D] mt-0.5">
              Live toast queue, inline dismissible banners, slide-over detail drawer, confirmation
              dialog, shimmer skeletons, and reusable empty state.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#5E6664]">Inline Alert Banners</div>
              {showInfoBanner ? (
                <AlertBanner
                  tone="info"
                  title="Q2 Milestone Sync Scheduled"
                  description="Sir Alba's roadmap snapshot will refresh automatically at 18:00 WIB."
                  onDismiss={() => setShowInfoBanner(false)}
                />
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setShowInfoBanner(true)}>
                  Restore Info Banner
                </Button>
              )}

              {showWarningBanner ? (
                <AlertBanner
                  tone="warning"
                  title="2 Deliverables Approaching Deadline"
                  description="API integration and Performance optimization are due within 48 hours."
                  onDismiss={() => setShowWarningBanner(false)}
                />
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setShowWarningBanner(true)}>
                  Restore Warning Banner
                </Button>
              )}

              <AlertBanner
                tone="success"
                title="Backup Verified"
                description="All 12 projects and 12 active tasks are persisted locally."
              />

              <div className="pt-2 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<PanelRightOpen className="w-3.5 h-3.5" />}
                  onClick={() => setDrawerOpen(true)}
                >
                  Open Slide-Over Drawer
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<ShieldAlert className="w-3.5 h-3.5" />}
                  onClick={() => setConfirmOpen(true)}
                >
                  Open Confirm Dialog
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    pushToast({
                      tone: 'warning',
                      title: 'WIP Limit Reached',
                      description: 'In Progress column currently holds 3 active items.',
                    })
                  }
                >
                  Trigger Warning Toast
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5E6664]">
                  Skeleton Loader & Empty State
                </span>
                <button
                  type="button"
                  onClick={() => setShowSkeletons((v) => !v)}
                  className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  {showSkeletons ? 'Hide skeleton preview' : 'Show skeleton preview'}
                </button>
              </div>

              {showSkeletons && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SkeletonCard />
                  <div className="bg-white rounded-xl border border-[#E6E6E2] p-4 space-y-2.5">
                    <SkeletonLine className="h-3.5 w-32" />
                    <SkeletonLine className="h-2.5 w-full" />
                    <SkeletonLine className="h-2.5 w-4/5" />
                    <SkeletonLine className="h-2.5 w-3/5" />
                  </div>
                </div>
              )}

              <EmptyState
                icon={<FolderOpen className="w-5 h-5" />}
                title="No archived sprints yet"
                description="Completed sprint snapshots will appear here once closed by Sir Alba."
                action={
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      pushToast({ tone: 'info', title: 'Archive filter cleared' })
                    }
                  >
                    Create Sprint Snapshot
                  </Button>
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* 4. Navigation & Layout */}
      {showSection('navigation') && (
        <section
          aria-label="Navigation and Layout"
          className="bg-white rounded-xl border border-[#E6E6E2] p-5 space-y-5"
        >
          <div className="pb-3 border-b border-[#F0F0EC]">
            <h2 className="text-[15px] font-bold text-[#14191A]">
              Navigation, Stepper, Pagination & Accordion
            </h2>
            <p className="text-xs text-[#787F7D] mt-0.5">
              Breadcrumbs trail, underline tabs, multi-step workflow stepper, interactive
              pagination, and collapsible disclosure accordion.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF9F7] border border-[#EAEAE5]">
              <Breadcrumbs
                items={[
                  { label: 'DashboardAlba', onClick: () => onNavigateSection('dashboard') },
                  { label: 'Workspace', onClick: () => onNavigateSection('projects') },
                  { label: 'Alba Web Platform' },
                ]}
              />
              <span className="text-[11px] text-[#787F7D]">Click any parent breadcrumb to navigate</span>
            </div>

            <div className="space-y-3">
              <Tabs
                variant="underline"
                activeTab={demoTab}
                onChange={setDemoTab}
                tabs={[
                  { id: 'overview', label: 'Overview' },
                  { id: 'members', label: 'Members', count: team.length },
                  { id: 'billing', label: 'Billing & Plan' },
                ]}
              />
              <p className="text-xs text-[#5E6664]">
                {demoTab === 'overview' &&
                  'Overview tab displays active milestones, sprint health, and key KPIs.'}
                {demoTab === 'members' &&
                  `Members tab shows all ${team.length} active contributors with presence controls.`}
                {demoTab === 'billing' &&
                  'Billing tab manages Alba Pro seats, invoices, and annual renewal.'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#5E6664]">Workflow Stepper</div>
              <Stepper
                activeStep={activeStep}
                onSelectStep={setActiveStep}
                steps={[
                  { id: 's1', title: 'Scope & Brief', subtitle: 'Define KPIs & owners' },
                  { id: 's2', title: 'Design & Build', subtitle: 'Sprint execution active' },
                  { id: 's3', title: 'QA & Launch', subtitle: 'Final sign-off by Sir Alba' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#5E6664]">Accordion Disclosure</div>
                <Accordion
                  items={[
                    {
                      id: 'a1',
                      title: 'How do I reuse these components in other screens?',
                      meta: 'Import from src/components/ui',
                      content:
                        'Every small primitive (Button, TextField, SwitchToggle, Drawer, Pagination, MiniStatCard, Toast) is exported from src/components/ui/index.ts with strict TypeScript props.',
                    },
                    {
                      id: 'a2',
                      title: 'Can I customize the accent color system?',
                      meta: 'Alabaster · Obsidian · Forest Teal',
                      content:
                        'All components follow DashboardAlba tokens: warm alabaster background (#F7F7F5), crisp hairline stone borders (#E6E6E2), obsidian ink (#14191A), and forest teal (#0F766E).',
                    },
                    {
                      id: 'a3',
                      title: 'Keyboard shortcuts supported globally',
                      meta: 'Cmd/Ctrl + K · Escape',
                      content:
                        'Press Cmd+K or Ctrl+K anywhere in DashboardAlba to open the Command Palette, and press Escape to close modals, drawers, or dropdown menus.',
                    },
                  ]}
                />
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#5E6664]">Table Pagination</div>
                <div className="p-4 rounded-xl border border-[#E6E6E2] bg-[#FAF9F7]">
                  <Pagination
                    currentPage={page}
                    totalItems={96}
                    pageSize={10}
                    onPageChange={setPage}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Data Display & Micro-Widgets */}
      {showSection('data') && (
        <section
          aria-label="Data Display and Micro-Widgets"
          className="bg-white rounded-xl border border-[#E6E6E2] p-5 space-y-5"
        >
          <div className="pb-3 border-b border-[#F0F0EC]">
            <h2 className="text-[15px] font-bold text-[#14191A]">
              Data Display, Sparklines, Timeline & File Upload
            </h2>
            <p className="text-xs text-[#787F7D] mt-0.5">
              Mini stat cards with inline SVG sparklines, status indicators, linear & circular
              progress meters, key-value specs, avatar stacks, activity timeline, and drag-and-drop
              file uploader.
            </p>
          </div>

          {/* Sparkline Mini Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <MiniStatCard
              label="Sprint Velocity"
              value="42 pts"
              delta="+14% vs last sprint"
              positive
              trend={[24, 28, 26, 33, 35, 39, 42]}
            />
            <MiniStatCard
              label="Avg Review Cycle"
              value="3.4 hrs"
              delta="-22% faster"
              positive
              trend={[6.2, 5.4, 5.1, 4.6, 4.0, 3.7, 3.4]}
            />
            <MiniStatCard
              label="Open Blockers"
              value="2"
              delta="+1 this week"
              positive={false}
              trend={[1, 0, 1, 1, 2, 1, 2]}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Progress, Statuses, Key-Value & Avatars */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <StatusIndicator label="On Track" tone="teal" />
                <StatusIndicator label="Completed" tone="green" />
                <StatusIndicator label="Needs Review" tone="amber" />
                <StatusIndicator label="Blocked" tone="red" />
                <StatusIndicator label="Archived" tone="neutral" />
              </div>

              <div className="space-y-3">
                <LinearProgress label="Design System Tokens" value={92} tone="teal" />
                <LinearProgress label="API Migration" value={64} tone="obsidian" />
                <LinearProgress label="QA Regression Suite" value={48} tone="amber" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <CircularProgress value={78} label="Release Readiness" />
                <div className="flex items-center gap-2">
                  <Avatar member={team[0]} size="sm" />
                  <AvatarStack members={team.slice(0, 4)} extraCount={team.length - 4} size="sm" />
                </div>
              </div>

              <KeyValueList
                rows={[
                  { key: 'Workspace Owner', value: 'Sir Alba' },
                  { key: 'Active Modules', value: '13 Views' },
                  { key: 'Storage Used', value: '1.4 GB / 250 GB' },
                  { key: 'Export Format', value: 'JSON · CSV' },
                ]}
              />
            </div>

            {/* Activity Timeline */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#5E6664]">Activity Timeline</div>
              <div className="p-4 rounded-xl border border-[#E6E6E2] bg-white">
                <ActivityTimeline
                  entries={[
                    {
                      id: 'tl1',
                      title: 'Published DashboardAlba UI Kit',
                      detail: 'Added 28 reusable micro-components with accessibility & tests.',
                      time: 'Just now',
                      actor: 'Sir Alba',
                      tone: 'teal',
                    },
                    {
                      id: 'tl2',
                      title: 'Approved Alba Web Platform specs',
                      detail: 'Signed off on minimalist alabaster palette & tabular typography.',
                      time: '2h ago',
                      actor: 'Nadia Kusuma',
                      tone: 'green',
                    },
                    {
                      id: 'tl3',
                      title: 'Flagged Core API latency check',
                      detail: 'Requested profiling pass before Q2 rollout.',
                      time: 'Yesterday',
                      actor: 'Hana Wijaya',
                      tone: 'amber',
                    },
                  ]}
                />
              </div>
            </div>

            {/* File Dropzone */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#5E6664]">File Dropzone</div>
              <FileDropzone files={uploadedFiles} onFilesChange={setUploadedFiles} />
            </div>
          </div>
        </section>
      )}

      {/* Slide-over Drawer Demo */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Quick Inspector Drawer"
        subtitle="Slide-over panel for viewing item specs without leaving the current page."
      >
        <div className="space-y-5">
          <AlertBanner
            tone="info"
            title="Live Slide-Over Panel"
            description="Great for task details, audit logs, or quick edit forms on wide admin layouts."
          />
          <KeyValueList
            rows={[
              { key: 'Component', value: 'Drawer' },
              { key: 'Trigger', value: 'Button / Row Click' },
              { key: 'Keyboard', value: 'Escape to close' },
              { key: 'Owner', value: 'Sir Alba' },
            ]}
          />
          <LinearProgress label="Inspection Checklist" value={85} tone="teal" />
          <div className="pt-3 border-t border-[#EAEAE5] flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
            <Button
              variant="accent"
              onClick={() => {
                setDrawerOpen(false);
                pushToast({ tone: 'success', title: 'Inspector changes applied' });
              }}
            >
              Apply & Close
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Confirmation Dialog Demo */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Action"
        description="This reusable confirmation dialog safeguards destructive actions like deleting records or resetting workspace data."
        confirmLabel="Confirm Action"
        destructive
        onConfirm={() =>
          pushToast({
            tone: 'success',
            title: 'Confirmed',
            description: 'Confirmation dialog callback executed cleanly.',
          })
        }
      />
    </div>
  );
}
