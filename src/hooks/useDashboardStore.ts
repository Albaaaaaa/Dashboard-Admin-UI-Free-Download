import { useCallback, useEffect, useState } from 'react';
import { createInitialDashboardState } from '../data/seedData';
import type {
  CalendarEvent,
  ClientAccount,
  DashboardState,
  MemberStatus,
  Project,
  ResearchSessionRecord,
  Task,
  TaskStatus,
  TeamMember,
  TimeLog,
  WorkspaceDocument,
  WorkspaceSettings,
} from '../types/dashboard';

const STORAGE_KEY = 'dashboardalba_workspace_v2';

function loadInitialState(): DashboardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDashboardState();
    const parsed = JSON.parse(raw) as Partial<DashboardState>;
    const seed = createInitialDashboardState();
    return {
      projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : seed.projects,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      team: Array.isArray(parsed.team) && parsed.team.length > 0 ? parsed.team : seed.team,
      events: Array.isArray(parsed.events) ? parsed.events : seed.events,
      timeLogs: Array.isArray(parsed.timeLogs) ? parsed.timeLogs : seed.timeLogs,
      clients: Array.isArray(parsed.clients) ? parsed.clients : seed.clients,
      documents: Array.isArray(parsed.documents) ? parsed.documents : seed.documents,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : seed.notifications,
      researchHistory: Array.isArray(parsed.researchHistory) ? parsed.researchHistory : seed.researchHistory,
      settings: parsed.settings ? { ...seed.settings, ...parsed.settings } : seed.settings,
    };
  } catch {
    return createInitialDashboardState();
  }
}

export function useDashboardStore() {
  const [state, setState] = useState<DashboardState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const addTask = useCallback((task: Omit<Task, 'id'>) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id }, ...prev.tasks],
      notifications: [
        {
          id: `n_${Date.now()}`,
          title: `New task created: ${task.title}`,
          description: `Added to ${task.status.replace('_', ' ')} (${task.priority} priority).`,
          time: 'Just now',
          read: false,
          targetSection: 'kanban',
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  const updateTask = useCallback((taskId: string, patch: Partial<Task>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
    }));
  }, []);

  const moveTaskStatus = useCallback((taskId: string, nextStatus: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const addProject = useCallback((project: Omit<Project, 'id'>) => {
    const id = `p_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      projects: [{ ...project, id }, ...prev.projects],
    }));
  }, []);

  const updateProject = useCallback((projectId: string, patch: Partial<Project>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
  }, []);

  const addEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    const id = `ev_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      events: [...prev.events, { ...event, id }],
    }));
  }, []);

  const deleteEvent = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
  }, []);

  const updateMemberStatus = useCallback((memberId: string, status: MemberStatus) => {
    setState((prev) => ({
      ...prev,
      team: prev.team.map((m) => (m.id === memberId ? { ...m, status } : m)),
    }));
  }, []);

  const addMember = useCallback((member: Omit<TeamMember, 'id'>) => {
    const id = `m_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      team: [...prev.team, { ...member, id }],
    }));
  }, []);

  const addTimeLog = useCallback((log: Omit<TimeLog, 'id'>) => {
    const id = `tl_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      timeLogs: [{ ...log, id }, ...prev.timeLogs],
    }));
  }, []);

  const deleteTimeLog = useCallback((logId: string) => {
    setState((prev) => ({
      ...prev,
      timeLogs: prev.timeLogs.filter((l) => l.id !== logId),
    }));
  }, []);

  const addClient = useCallback((client: Omit<ClientAccount, 'id'>) => {
    const id = `c_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      clients: [{ ...client, id }, ...prev.clients],
    }));
  }, []);

  const addDocument = useCallback((doc: Omit<WorkspaceDocument, 'id'>) => {
    const id = `d_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      documents: [{ ...doc, id }, ...prev.documents],
    }));
  }, []);

  const deleteDocument = useCallback((docId: string) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== docId),
    }));
  }, []);

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const saveResearchSession = useCallback((record: ResearchSessionRecord) => {
    setState((prev) => ({
      ...prev,
      researchHistory: [
        record,
        ...prev.researchHistory.filter((item) => item.id !== record.id),
      ].slice(0, 20),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<WorkspaceSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDashboardState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  return {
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
  };
}
