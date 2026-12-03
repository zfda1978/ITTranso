import { useState } from 'react';
import type { TeamMember } from '../types/itsm';

interface TeamAvatarProps {
  member: TeamMember | undefined;
  size?: 'sm' | 'md';
}

export function TeamAvatar({ member, size = 'sm' }: TeamAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const dims = size === 'sm' ? 'h-6 w-6 text-[11px]' : 'h-8 w-8 text-xs';

  if (!member) {
    return (
      <span
        className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 font-mono text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400`}
        aria-hidden="true"
      >
        --
      </span>
    );
  }

  const initials = member.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (imgFailed || !member.avatarUrl) {
    return (
      <span
        className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-200 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200`}
        title={member.name}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={member.avatarUrl}
      alt={`${member.name} — ${member.role}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${dims} shrink-0 rounded-full border border-slate-200 object-cover dark:border-slate-700`}
    />
  );
}
