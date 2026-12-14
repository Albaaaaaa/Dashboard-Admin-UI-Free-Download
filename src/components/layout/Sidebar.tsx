import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Calendar,
  CheckSquare,
  Clock,
  Compass,
  Crown,
  FileText,
  FolderKanban,
  Home,
  Layers,
  Settings,
  UserSquare2,
  Users,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { NavSection } from '../../types/dashboard';
import { FlowTaskLogo } from '../ui/FlowTaskLogo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenUpgrade: () => void;
  planTier: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'kanban', label: 'Kanban', icon: FolderKanban },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'time-tracking', label: 'Time Tracking', icon: Clock },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'deep-research', label: 'Deep Research', icon: Compass },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'clients', label: 'Clients', icon: UserSquare2 },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'components', label: 'UI Kit', icon: Layers },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  onOpenUpgrade,
  planTier,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-[#FCFBF9] w-[240px]">
      {/* Brand Header */}
      <div className="h-[64px] px-5 flex items-center justify-between border-b border-[#EAEAE5] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectSection('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg"
        >
          <FlowTaskLogo />
          <span className="font-display text-[15.5px] font-extrabold tracking-tight text-[#14191A] whitespace-nowrap">
            DashboardAlba
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#E9F5F3] text-[#0F766E] font-semibold'
                  : 'text-stone-600 hover:bg-stone-100/80 hover:text-[#14191A]'
              }`}
            >
              <Icon
                className={`w-[16px] h-[16px] shrink-0 ${
                  isActive ? 'text-[#0F766E]' : 'text-stone-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Matte Obsidian Minimalist Upgrade Card */}
      <div className="p-3.5 shrink-0">
        <div className="rounded-xl bg-[#14191A] p-4 text-white border border-stone-800">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-lg bg-[#0F766E]/25 border border-[#14B8A6]/30 flex items-center justify-center shrink-0">
              <Crown className="w-3.5 h-3.5 text-[#2DD4BF]" />
            </span>
            <h3 className="text-[13.5px] font-bold leading-tight">
              {planTier === 'Pro' ? 'Alba Pro Active' : 'Alba Pro'}
            </h3>
          </div>
          <p className="text-[11.5px] text-stone-400 leading-relaxed mb-3.5">
            {planTier === 'Pro'
              ? 'Unlimited boards, custom exports, and advanced automation active.'
              : 'Unlock unlimited projects, executive analytics, and priority sync.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onOpenUpgrade();
              onCloseMobile();
            }}
            className="w-full py-2 px-3 rounded-lg bg-white text-[#14191A] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{planTier === 'Pro' ? 'Manage Plan' : 'Upgrade Plan'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar with full-height alabaster rail */}
      <aside className="hidden lg:block shrink-0 w-[240px] bg-[#FCFBF9] border-r border-[#EAEAE5]">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-stone-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
