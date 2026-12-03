import type {
  AssetStatus,
  ChangeRisk,
  ChangeStatus,
  IncidentPriority,
  IncidentStatus,
} from '../types/itsm';

export function formatSlaRemaining(minutes: number, status: IncidentStatus): {
  label: string;
  tone: 'nominal' | 'warning' | 'critical' | 'resolved';
} {
  if (status === 'Resolved') {
    return { label: 'Met · Closed', tone: 'resolved' };
  }
  if (minutes < 0) {
    const abs = Math.abs(minutes);
    const hrs = Math.floor(abs / 60);
    const mins = abs % 60;
    return {
      label: hrs > 0 ? `${hrs}h ${mins}m overdue` : `${mins}m overdue`,
      tone: 'critical',
    };
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const label = hrs > 0 ? `${hrs}h ${mins}m left` : `${mins}m left`;
  if (minutes <= 90) {
    return { label, tone: 'warning' };
  }
  return { label, tone: 'nominal' };
}

export function formatShortDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-GB', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDateOnly(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function getIncidentStatusToneClass(status: IncidentStatus): string {
  switch (status) {
    case 'Resolved':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'In Progress':
      return 'text-blue-700 dark:text-blue-400';
    case 'Waiting on User':
      return 'text-amber-700 dark:text-amber-400';
    case 'Open':
    default:
      return 'text-slate-900 dark:text-slate-100';
  }
}

export function getPriorityToneClass(priority: IncidentPriority): string {
  switch (priority) {
    case 'P1 Critical':
      return 'text-red-700 dark:text-red-400 font-semibold';
    case 'P2 High':
      return 'text-amber-700 dark:text-amber-400 font-medium';
    case 'P3 Medium':
      return 'text-slate-700 dark:text-slate-300';
    case 'P4 Low':
    default:
      return 'text-slate-500 dark:text-slate-400';
  }
}

export function getAssetStatusToneClass(status: AssetStatus): string {
  switch (status) {
    case 'Active':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Maintenance':
      return 'text-amber-700 dark:text-amber-400';
    case 'Decommissioned':
      return 'text-red-700 dark:text-red-400';
    case 'In Stock':
    default:
      return 'text-blue-700 dark:text-blue-400';
  }
}

export function getChangeStatusToneClass(status: ChangeStatus): string {
  switch (status) {
    case 'Completed':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Scheduled':
      return 'text-blue-700 dark:text-blue-400';
    case 'CAB Review':
      return 'text-amber-700 dark:text-amber-400';
    case 'Draft':
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

export function getRiskToneClass(risk: ChangeRisk): string {
  switch (risk) {
    case 'High':
      return 'text-red-700 dark:text-red-400 font-semibold';
    case 'Medium':
      return 'text-amber-700 dark:text-amber-400 font-medium';
    case 'Low':
    default:
      return 'text-emerald-700 dark:text-emerald-400';
  }
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
