import {
  BarChart3,
  ClipboardEdit,
  GitPullRequest,
  Kanban,
  Laptop,
  Moon,
  Network,
  RotateCcw,
  Sun,
  Table2,
  Ticket,
  Workflow,
  X,
} from 'lucide-react';
import type { BaseSnapshot, TableId, ViewMode } from '../types/itsm';
import { TeamAvatar } from './TeamAvatar';

interface SidebarProps {
  snapshot: BaseSnapshot;
  activeTable: TableId;
  activeView: ViewMode;
  darkMode: boolean;
  mobileOpen: boolean;
  onSelectTable: (table: TableId) => void;
  onSelectView: (view: ViewMode) => void;
  onToggleDarkMode: () => void;
  onResetBase: () => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  snapshot,
  activeTable,
  activeView,
  darkMode,
  mobileOpen,
  onSelectTable,
  onSelectView,
  onToggleDarkMode,
  onResetBase,
  onCloseMobile,
}: SidebarProps) {
  const activeAgent = snapshot.team[0];

  const tables: { id: TableId; label: string; count: number; icon: typeof Ticket }[] = [
    { id: 'incidents', label: 'Incidents & Tickets', count: snapshot.incidents.length, icon: Ticket },
    { id: 'assets', label: 'IT Assets CMDB', count: snapshot.assets.length, icon: Laptop },
    { id: 'changes', label: 'Change Requests', count: snapshot.changes.length, icon: GitPullRequest },
    { id: 'automations', label: 'Automation Rules', count: snapshot.automations.length, icon: Workflow },
  ];

  const views: { id: ViewMode; label: string; icon: typeof Table2 }[] = [
    { id: 'grid', label: 'Grid View', icon: Table2 },
    { id: 'kanban', label: 'Kanban Board', icon: Kanban },
    { id: 'topology', label: 'Asset Topology', icon: Network },
    { id: 'analytics', label: 'SLA & Analytics', icon: BarChart3 },
    { id: 'portal', label: 'Intake Portal', icon: ClipboardEdit },
  ];

  const content = (
    <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-blue-700 dark:text-blue-400"
          >
            <rect x="2" y="3" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.75" />
            <line x1="2" y1="8" x2="18" y2="8" stroke="currentColor" strokeWidth="1.5" />
            <line x1="8" y1="8" x2="8" y2="17" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
            SeaTable ITSM
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <div className="px-2 pb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          Base · {snapshot.baseName}
        </div>

        <nav aria-label="SeaTable Tables" className="space-y-1">
          {tables.map((table) => {
            const Icon = table.icon;
            const isSelected =
              activeTable === table.id && (activeView === 'grid' || activeView === 'kanban');
            return (
              <button
                key={table.id}
                type="button"
                onClick={() => {
                  onSelectTable(table.id);
                  if (activeView === 'analytics' || activeView === 'portal' || activeView === 'topology') {
                    onSelectView('grid');
                  }
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{table.label}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {table.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-7 px-2 pb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          Workspace Views
        </div>

        <nav aria-label="Workspace Views" className="space-y-1">
          {views.map((view) => {
            const Icon = view.icon;
            const isSelected = activeView === view.id;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => {
                  onSelectView(view.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? 'bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{view.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="mb-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            type="button"
            onClick={onResetBase}
            title="Restore sample SeaTable base records"
            className="flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            aria-label="Restore sample data"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 rounded-md px-1.5 py-1">
          <TeamAvatar member={activeAgent} size="md" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
              {activeAgent?.name}
            </div>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
              {activeAgent?.role}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:shrink-0">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full">{content}</aside>
        </div>
      )}
    </>
  );
}
