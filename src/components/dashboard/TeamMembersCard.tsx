import { ArrowRight } from 'lucide-react';
import type { MemberStatus, TeamMember } from '../../types/dashboard';
import { Avatar } from '../ui/Avatar';

interface TeamMembersCardProps {
  team: TeamMember[];
  onViewAll: () => void;
  onCycleMemberStatus: (memberId: string, nextStatus: MemberStatus) => void;
}

const STATUS_CYCLE: Record<MemberStatus, MemberStatus> = {
  Online: 'In a meeting',
  'In a meeting': 'Away',
  Away: 'Online',
};

const STATUS_STYLES: Record<MemberStatus, { text: string; dot: string }> = {
  Online: {
    text: 'text-[#0F766E]',
    dot: 'bg-[#0F766E]',
  },
  'In a meeting': {
    text: 'text-[#C26D27]',
    dot: 'bg-[#C26D27]',
  },
  Away: {
    text: 'text-[#787F7D]',
    dot: 'bg-[#A1A8A6]',
  },
};

export function TeamMembersCard({
  team,
  onViewAll,
  onCycleMemberStatus,
}: TeamMembersCardProps) {
  const visibleMembers = team.slice(0, 5);

  return (
    <section
      aria-label="Team Members"
      className="bg-white rounded-xl border border-[#E6E6E2] shadow-[0_1px_2px_rgba(20,25,26,0.03)] p-5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#F0F0EC]">
        <div>
          <h2 className="text-[15px] font-bold text-[#14191A] tracking-tight">Team Members</h2>
          <p className="text-[11px] text-[#787F7D] mt-0.5">Live workspace presence</p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-[#0F766E] hover:text-[#0D5E58] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="divide-y divide-[#F2F2EE] flex-1 flex flex-col justify-between">
        {visibleMembers.map((member) => {
          const badge = STATUS_STYLES[member.status];
          return (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 py-2 first:pt-0.5 last:pb-0.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar member={member} size="md" />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#14191A] truncate">
                    {member.name}
                  </div>
                  <div className="text-[11px] text-[#787F7D] truncate">{member.role}</div>
                </div>
              </div>

              <button
                type="button"
                title="Click to update presence status"
                aria-label={`${member.name} status: ${member.status}. Click to change`}
                onClick={() => onCycleMemberStatus(member.id, STATUS_CYCLE[member.status])}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 hover:bg-[#F4F4F1] transition-colors cursor-pointer ${badge.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
                <span>{member.status}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
