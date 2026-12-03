import { Download, Menu, Plus } from 'lucide-react';
import type { TableId, ViewMode } from '../types/itsm';

interface TopBarProps {
  activeTable: TableId;
  activeView: ViewMode;
  onOpenMobileNav: () => void;
  onExportCsv: () => void;
  onOpenCreateModal: () => void;
}

const TABLE_LABELS: Record<TableId, string> = {
  incidents: 'Incidents & Tickets',
  assets: 'IT Assets CMDB',
  changes: 'Change Requests',
  automations: 'Automation Rules',
};

const VIEW_LABELS: Record<ViewMode, string> = {
  grid: 'Grid View',
  kanban: 'Kanban Board',
  topology: 'Asset Topology & Activity',
  analytics: 'SLA & Analytics',
  portal: 'Self-Service Portal',
};

export function TopBar({
  activeTable,
  activeView,
  onOpenMobileNav,
  onExportCsv,
  onOpenCreateModal,
}: TopBarProps) {
  const createLabel =
    activeView === 'portal' || activeView === 'analytics'
      ? 'New Ticket'
      : activeView === 'topology' || activeTable === 'assets'
        ? 'Add Asset'
        : activeTable === 'changes'
          ? 'New Change'
          : activeTable === 'automations'
            ? 'New Rule'
            : 'New Ticket';

  const currentTrail =
    activeView === 'analytics' || activeView === 'portal' || activeView === 'topology'
      ? VIEW_LABELS[activeView]
      : `${TABLE_LABELS[activeTable]} · ${VIEW_LABELS[activeView]}`;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
            IT Operations
          </span>
          <span className="hidden text-slate-300 sm:inline dark:text-slate-700">/</span>
          <h1 className="truncate font-display text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
            {currentTrail}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {activeView !== 'portal' && activeView !== 'analytics' && activeView !== 'topology' && (
          <button
            type="button"
            onClick={onExportCsv}
            className="hidden items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{createLabel}</span>
        </button>
      </div>
    </header>
  );
}
