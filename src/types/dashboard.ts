export type NavSection =
  | 'dashboard'
  | 'projects'
  | 'tasks'
  | 'kanban'
  | 'calendar'
  | 'time-tracking'
  | 'reports'
  | 'deep-research'
  | 'team'
  | 'clients'
  | 'documents'
  | 'components'
  | 'settings';

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type MemberStatus = 'Online' | 'In a meeting' | 'Away';
export type ProjectColor = 'blue' | 'purple' | 'green' | 'orange';
export type DateRangeKey = 'may_2025' | 'apr_2025' | 'last_7_days' | 'q2_2025';
export type ActivityRangeKey = '7d' | '14d' | '30d';

export interface Project {
  id: string;
  name: string;
  client: string;
  category: string;
  progress: number;
  color: ProjectColor;
  status: 'Active' | 'At Risk' | 'Completed';
  dueDate: string;
  budget: number;
  spent: number;
  leadId: string;
  featured: boolean;
}

export interface SubTask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  projectId: string;
  subtasks: SubTask[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  status: MemberStatus;
  avatar?: string;
  initials: string;
  avatarBg: string;
  utilization: number;
  tasksCompleted: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  day: number; // May 2025 day (1..31)
  startTime: string;
  endTime: string;
  color: 'blue' | 'red' | 'amber' | 'green';
  attendeeIds: string[];
  extraAttendees?: number;
  location: string;
  notes: string;
}

export interface TimeLog {
  id: string;
  projectId: string;
  taskTitle: string;
  memberId: string;
  date: string;
  durationSeconds: number;
  billable: boolean;
}

export interface ClientAccount {
  id: string;
  company: string;
  contactName: string;
  email: string;
  industry: string;
  activeProjects: number;
  contractValue: number;
  status: 'Active' | 'Onboarding' | 'Renewal';
  lastContact: string;
}

export interface WorkspaceDocument {
  id: string;
  title: string;
  category: 'Design' | 'Specs' | 'Contracts' | 'Reports';
  projectId: string;
  ownerId: string;
  updatedAt: string;
  size: string;
  summary: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  targetSection: NavSection;
}

export interface DailyActivityPoint {
  day: string;
  completed: number;
  inProgress: number;
  created: number;
}

export interface ResearchSessionRecord {
  id: string;
  prompt: string;
  createdAt: string;
  status: string;
  mode: 'direct' | 'plan';
  reportText: string;
  sources: { title: string; url: string }[];
  followUps: { question: string; answer: string }[];
}

export interface WorkspaceSettings {
  workspaceName: string;
  userName: string;
  userRole: string;
  userEmail: string;
  timezone: string;
  emailDigest: boolean;
  taskReminders: boolean;
  weeklySummary: boolean;
  wipLimitInProgress: number;
  planTier: 'Starter' | 'Pro' | 'Enterprise';
}

export interface DashboardState {
  projects: Project[];
  tasks: Task[];
  team: TeamMember[];
  events: CalendarEvent[];
  timeLogs: TimeLog[];
  clients: ClientAccount[];
  documents: WorkspaceDocument[];
  notifications: NotificationItem[];
  researchHistory: ResearchSessionRecord[];
  settings: WorkspaceSettings;
}
