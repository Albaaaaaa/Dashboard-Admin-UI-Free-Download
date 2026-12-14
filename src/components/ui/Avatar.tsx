import { useState } from 'react';
import type { TeamMember } from '../../types/dashboard';

interface AvatarProps {
  member?: TeamMember;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-11 h-11 text-sm',
};

export function Avatar({ member, size = 'md', className = '' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!member) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full bg-slate-200 text-slate-600 font-semibold shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      >
        ?
      </span>
    );
  }

  if (member.avatar && !imgFailed) {
    return (
      <img
        src={member.avatar}
        alt={member.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`rounded-full object-cover shrink-0 ring-2 ring-white ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      title={member.name}
      style={{ backgroundColor: member.avatarBg }}
      className={`inline-flex items-center justify-center rounded-full text-slate-800 font-semibold shrink-0 ring-2 ring-white ${SIZE_CLASSES[size]} ${className}`}
    >
      {member.initials}
    </span>
  );
}

interface AvatarStackProps {
  members: TeamMember[];
  extraCount?: number;
  size?: 'xs' | 'sm';
}

export function AvatarStack({ members, extraCount = 0, size = 'xs' }: AvatarStackProps) {
  return (
    <div className="flex items-center -space-x-1.5 shrink-0">
      {members.map((member) => (
        <Avatar key={member.id} member={member} size={size} />
      ))}
      {extraCount > 0 && (
        <span
          className={`inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-600 font-semibold ring-2 ring-white tabular-nums ${
            size === 'xs' ? 'w-6 h-6 text-[10px]' : 'w-7 h-7 text-[11px]'
          }`}
        >
          +{extraCount}
        </span>
      )}
    </div>
  );
}
