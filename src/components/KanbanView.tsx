import { useMemo, useState } from 'react';
import { ChevronRight, Kanban, Search, Table2 } from 'lucide-react';
import type {
  BaseSnapshot,
  ChangeStatus,
  IncidentStatus,
  TableId,
  ViewMode,
} from '../types/itsm';
import {
  formatShortDateTime,
  formatSlaRemaining,
  getPriorityToneClass,
  getRiskToneClass,
} from '../utils/itsmFormat';
import type { SelectedRecord } from './GridView';
import { TeamAvatar } from './TeamAvatar';

interface KanbanViewProps {
  snapshot: BaseSnapshot;
  activeTable: TableId;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSwitchView: (view: ViewMode) => void;
  onSelectRecord: (record: SelectedRecord) => void;
  onUpdateIncident: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onUpdateChange: (id: string, patch: Record<string, unknown>) => Promise<void>;
}

const INCIDENT_STAGES: IncidentStatus[] = ['Open', 'In Progress', 'Waiting on User', 'Resolved'];
const CHANGE_STAGES: ChangeStatus[] = ['Draft', 'CAB Review', 'Scheduled', 'Completed'];

export function KanbanView({
  snapshot,
  activeTable,
  searchQuery,
  onSearchChange,
  onSwitchView,
  onSelectRecord,
  onUpdateIncident,
  onUpdateChange,
}: KanbanViewProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropStage, setDropStage] = useState<string | null>(null);

  const isChangeBoard = activeTable === 'changes';
  const teamMap = useMemo(() => new Map(snapshot.team.map((m) => [m.id, m])), [snapshot.team]);
  const assetMap = useMemo(() => new Map(snapshot.assets.map((a) => [a.id, a])), [snapshot.assets]);

  const q = searchQuery.trim().toLowerCase();

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onSwitchView('grid')}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchView('kanban')}
              className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm whitespace-nowrap shrink-0 dark:bg-slate-900 dark:text-slate-100"
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {isChangeBoard ? 'Change Control Pipeline' : 'Incident Triage Board'} · Drag cards or advance stage
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter board..."
            aria-label="Filter kanban cards"
            className="w-48 rounded-md border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:w-56 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-900"
          />
        </div>
      </div>

      <div className="flex-1 overflow-x-auto bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
        <div className="grid min-w-[960px] grid-cols-4 gap-4">
          {!isChangeBoard
            ? INCIDENT_STAGES.map((stage, stageIdx) => {
                const items = snapshot.incidents.filter((inc) => {
                  if (inc.status !== stage) return false;
                  if (!q) return true;
                  return (
                    inc.id.toLowerCase().includes(q) ||
                    inc.title.toLowerCase().includes(q) ||
                    inc.category.toLowerCase().includes(q)
                  );
                });
                const nextStage = INCIDENT_STAGES[stageIdx + 1];

                return (
                  <div
                    key={stage}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropStage(stage);
                    }}
                    onDragLeave={() => setDropStage(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDropStage(null);
                      if (draggedId) {
                        void onUpdateIncident(draggedId, { status: stage });
                        setDraggedId(null);
                      }
                    }}
                    className={`flex min-h-[480px] flex-col rounded-lg border p-3 transition-colors ${
                      dropStage === stage
                        ? 'border-blue-500 bg-blue-50/40 dark:border-blue-400 dark:bg-blue-950/20'
                        : 'border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <h2 className="font-display text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {stage}
                      </h2>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {items.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {items.map((inc) => {
                        const assignee = inc.assigneeId ? teamMap.get(inc.assigneeId) : undefined;
                        const asset = inc.linkedAssetId
                          ? assetMap.get(inc.linkedAssetId)
                          : undefined;
                        const sla = formatSlaRemaining(inc.slaRemainingMinutes, inc.status);

                        return (
                          <article
                            key={inc.id}
                            draggable
                            onDragStart={() => setDraggedId(inc.id)}
                            onDragEnd={() => {
                              setDraggedId(null);
                              setDropStage(null);
                            }}
                            className="cursor-grab rounded-md border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300 active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {inc.id}
                              </span>
                              <span className={getPriorityToneClass(inc.priority)}>
                                {inc.priority}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onSelectRecord({ table: 'incidents', id: inc.id })}
                              className="mt-2 block text-left text-[13px] font-medium leading-snug text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                            >
                              {inc.title}
                            </button>

                            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                              {inc.category}
                              {asset ? ` · ${asset.assetTag}` : ''}
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                              <div className="flex items-center gap-2">
                                <TeamAvatar member={assignee} size="sm" />
                                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                                  {sla.label}
                                </span>
                              </div>
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void onUpdateIncident(inc.id, { status: nextStage })
                                  }
                                  title={`Move to ${nextStage}`}
                                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
                                >
                                  <span>{nextStage === 'Resolved' ? 'Resolve' : 'Advance'}</span>
                                  <ChevronRight className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            : CHANGE_STAGES.map((stage, stageIdx) => {
                const items = snapshot.changes.filter((chg) => {
                  if (chg.status !== stage) return false;
                  if (!q) return true;
                  return (
                    chg.id.toLowerCase().includes(q) || chg.title.toLowerCase().includes(q)
                  );
                });
                const nextStage = CHANGE_STAGES[stageIdx + 1];

                return (
                  <div
                    key={stage}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropStage(stage);
                    }}
                    onDragLeave={() => setDropStage(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDropStage(null);
                      if (draggedId) {
                        void onUpdateChange(draggedId, { status: stage });
                        setDraggedId(null);
                      }
                    }}
                    className={`flex min-h-[480px] flex-col rounded-lg border p-3 transition-colors ${
                      dropStage === stage
                        ? 'border-blue-500 bg-blue-50/40 dark:border-blue-400 dark:bg-blue-950/20'
                        : 'border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <h2 className="font-display text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {stage}
                      </h2>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {items.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {items.map((chg) => {
                        const owner = chg.ownerId ? teamMap.get(chg.ownerId) : undefined;
                        const asset = chg.linkedAssetId
                          ? assetMap.get(chg.linkedAssetId)
                          : undefined;

                        return (
                          <article
                            key={chg.id}
                            draggable
                            onDragStart={() => setDraggedId(chg.id)}
                            onDragEnd={() => {
                              setDraggedId(null);
                              setDropStage(null);
                            }}
                            className="cursor-grab rounded-md border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300 active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {chg.id}
                              </span>
                              <span className={getRiskToneClass(chg.risk)}>{chg.risk} Risk</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onSelectRecord({ table: 'changes', id: chg.id })}
                              className="mt-2 block text-left text-[13px] font-medium leading-snug text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                            >
                              {chg.title}
                            </button>

                            <div className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                              {formatShortDateTime(chg.windowStart)}
                              {asset ? ` · ${asset.assetTag}` : ''}
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                              <div className="flex items-center gap-2">
                                <TeamAvatar member={owner} size="sm" />
                                <span className="text-xs text-slate-600 dark:text-slate-300">
                                  {owner?.name ?? 'Unassigned'}
                                </span>
                              </div>
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void onUpdateChange(chg.id, { status: nextStage })
                                  }
                                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
                                >
                                  <span>Advance</span>
                                  <ChevronRight className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
