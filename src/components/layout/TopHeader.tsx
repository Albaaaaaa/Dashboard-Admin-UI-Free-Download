import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Command,
  Download,
  Menu,
  RotateCcw,
  Search,
  Settings,
  User,
} from 'lucide-react';
import type {
  ClientAccount,
  NavSection,
  NotificationItem,
  Project,
  Task,
  TeamMember,
  WorkspaceDocument,
} from '../../types/dashboard';
import { Avatar } from '../ui/Avatar';

interface TopHeaderProps {
  currentUser: TeamMember;
  userRole: string;
  projects: Project[];
  tasks: Task[];
  team: TeamMember[];
  clients: ClientAccount[];
  documents: WorkspaceDocument[];
  notifications: NotificationItem[];
  onOpenMobileMenu: () => void;
  onSelectSection: (section: NavSection) => void;
  onSelectTask: (task: Task) => void;
  onSelectProject: (project: Project) => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onExportWorkspace: () => void;
  onResetDemoData: () => void;
  onOpenCommandPalette: () => void;
}

export function TopHeader({
  currentUser,
  userRole,
  projects,
  tasks,
  team,
  clients,
  documents,
  notifications,
  onOpenMobileMenu,
  onSelectSection,
  onSelectTask,
  onSelectProject,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onExportWorkspace,
  onResetDemoData,
  onOpenCommandPalette,
}: TopHeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return {
      projects: projects.filter(
        (p) => p.name.toLowerCase().includes(q) || p.client.toLowerCase().includes(q)
      ).slice(0, 3),
      tasks: tasks.filter(
        (t) => t.title.toLowerCase().includes(q) || t.priority.toLowerCase().includes(q)
      ).slice(0, 4),
      people: team.filter(
        (m) => m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
      ).slice(0, 3),
      clients: clients.filter((c) => c.company.toLowerCase().includes(q)).slice(0, 2),
      documents: documents.filter((d) => d.title.toLowerCase().includes(q)).slice(0, 2),
    };
  }, [searchQuery, projects, tasks, team, clients, documents]);

  const totalMatches = searchResults
    ? searchResults.projects.length +
      searchResults.tasks.length +
      searchResults.people.length +
      searchResults.clients.length +
      searchResults.documents.length
    : 0;

  return (
    <header className="h-[64px] bg-[#FCFBF9]/95 backdrop-blur-sm border-b border-[#EAEAE5] px-3.5 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4 sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search */}
        <div ref={searchRef} className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects, tasks, or people..."
            aria-label="Search projects, tasks, or people"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F1F1EE] border border-transparent focus:border-[#0F766E]/40 focus:bg-white focus:outline-none text-[13px] text-[#14191A] placeholder:text-stone-400 truncate transition-all"
          />

          {searchFocused && searchQuery.trim().length > 0 && searchResults && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] bg-white rounded-xl border border-[#E6E6E2] shadow-xl p-2 z-50 max-h-[380px] overflow-y-auto">
              {totalMatches === 0 ? (
                <div className="py-6 text-center text-xs text-stone-500">
                  No matches found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.projects.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-stone-400">
                        Projects
                      </div>
                      {searchResults.projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            onSelectProject(p);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-medium text-stone-800 truncate">
                            {p.name}
                          </span>
                          <span className="text-[11px] text-stone-500 tabular-nums shrink-0 ml-2">
                            {p.progress}%
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.tasks.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-stone-400">
                        Tasks
                      </div>
                      {searchResults.tasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            onSelectTask(t);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-medium text-stone-800 truncate">
                            {t.title}
                          </span>
                          <span className="text-[11px] text-stone-500 shrink-0 ml-2">
                            {t.dueDate}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.people.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-stone-400">
                        People
                      </div>
                      {searchResults.people.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            onSelectSection('team');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                        >
                          <Avatar member={m} size="xs" />
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-stone-800 truncate">
                              {m.name}
                            </div>
                            <div className="text-[11px] text-stone-500 truncate">{m.role}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {(searchResults.clients.length > 0 || searchResults.documents.length > 0) && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-stone-400">
                        Clients & Documents
                      </div>
                      {searchResults.clients.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            onSelectSection('clients');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-medium text-stone-800 truncate">
                            {c.company}
                          </span>
                          <span className="text-[11px] text-stone-500">Client</span>
                        </button>
                      ))}
                      {searchResults.documents.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            onSelectSection('documents');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-medium text-stone-800 truncate">
                            {d.title}
                          </span>
                          <span className="text-[11px] text-stone-500">{d.category}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Utilities: Command Palette + Notifications + Sir Alba Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Open command palette"
          title="Quick command palette (⌘K)"
          className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#F1F1EE] hover:bg-[#E7E7E2] border border-[#E6E6E2] text-[11px] font-semibold text-[#5E6664] hover:text-[#14191A] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Command className="w-3 h-3" aria-hidden="true" />
          <span>K</span>
        </button>

        {/* Notifications Bell */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label={`Notifications (${unreadCount} unread)`}
            aria-expanded={notifOpen}
            className="relative w-9 h-9 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-100 hover:text-[#14191A] transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#C26D27] ring-2 ring-[#FCFBF9]"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-80 sm:w-96 bg-white rounded-xl border border-[#E6E6E2] shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#14191A]">Notifications</span>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {unreadCount} unread
                  </span>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#115E59] cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onMarkNotificationRead(item.id);
                      onSelectSection(item.targetSection);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F7F7F5] transition-colors cursor-pointer flex items-start gap-3 ${
                      item.read ? 'opacity-65' : 'bg-[#F3FAF9]'
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        item.read ? 'bg-stone-200' : 'bg-[#0F766E]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#14191A] leading-snug">
                        {item.title}
                      </p>
                      <p className="text-[11.5px] text-stone-500 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                      <span className="text-[11px] text-stone-400 mt-1 block">{item.time}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <span className="h-5 w-px bg-[#E6E6E2] hidden sm:block" aria-hidden="true" />

        {/* User Profile */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Open account menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2.5 pl-1 pr-1.5 py-1 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <Avatar member={currentUser} size="md" />
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-[13px] font-bold text-[#14191A] whitespace-nowrap">
                {currentUser.name}
              </div>
              <div className="text-[11px] text-stone-500 whitespace-nowrap">{userRole}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-stone-400 hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-56 bg-white rounded-xl border border-[#E6E6E2] shadow-xl p-1.5 z-50">
              <button
                type="button"
                onClick={() => {
                  onSelectSection('team');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-stone-700 hover:bg-[#F7F7F5] cursor-pointer"
              >
                <User className="w-4 h-4 text-stone-400" />
                <span>Team Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectSection('settings');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-stone-700 hover:bg-[#F7F7F5] cursor-pointer"
              >
                <Settings className="w-4 h-4 text-stone-400" />
                <span>Workspace Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onExportWorkspace();
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-stone-700 hover:bg-[#F7F7F5] cursor-pointer"
              >
                <Download className="w-4 h-4 text-stone-400" />
                <span>Export Workspace JSON</span>
              </button>
              <div className="my-1 border-t border-stone-100" />
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
