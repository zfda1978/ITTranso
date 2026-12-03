import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ExternalLink,
  Kanban,
  Network,
  Play,
  Plus,
  Search,
  Table2,
} from 'lucide-react';
import type {
  AssetStatus,
  BaseSnapshot,
  ChangeRisk,
  ChangeStatus,
  IncidentPriority,
  IncidentStatus,
  TableId,
  ViewMode,
} from '../types/itsm';
import {
  formatDateOnly,
  formatShortDateTime,
  formatSlaRemaining,
  getAssetStatusToneClass,
  getChangeStatusToneClass,
  getIncidentStatusToneClass,
  getPriorityToneClass,
  getRiskToneClass,
} from '../utils/itsmFormat';
import { TeamAvatar } from './TeamAvatar';

export interface SelectedRecord {
  table: 'incidents' | 'assets' | 'changes';
  id: string;
}

interface GridViewProps {
  snapshot: BaseSnapshot;
  activeTable: TableId;
  activeView: ViewMode;
  loading: boolean;
  searchQuery: string;
  statusFilter: string;
  onSearchChange: (q: string) => void;
  onStatusFilterChange: (status: string) => void;
  onSwitchView: (view: ViewMode) => void;
  onSelectRecord: (record: SelectedRecord) => void;
  onUpdateIncident: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onUpdateAsset: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onUpdateChange: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onToggleAutomation: (id: string, enabled: boolean) => Promise<void>;
  onRunAutomations: () => Promise<void>;
  onOpenCreateModal: () => void;
}

export function GridView({
  snapshot,
  activeTable,
  activeView,
  loading,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onSwitchView,
  onSelectRecord,
  onUpdateIncident,
  onUpdateAsset,
  onUpdateChange,
  onToggleAutomation,
  onRunAutomations,
  onOpenCreateModal,
}: GridViewProps) {
  const [sortAsc, setSortAsc] = useState(false);

  const teamMap = useMemo(
    () => new Map(snapshot.team.map((m) => [m.id, m])),
    [snapshot.team],
  );
  const assetMap = useMemo(
    () => new Map(snapshot.assets.map((a) => [a.id, a])),
    [snapshot.assets],
  );

  const incidentLinkCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const inc of snapshot.incidents) {
      if (inc.linkedAssetId && inc.status !== 'Resolved') {
        counts.set(inc.linkedAssetId, (counts.get(inc.linkedAssetId) ?? 0) + 1);
      }
    }
    return counts;
  }, [snapshot.incidents]);

  const filterTabs = useMemo(() => {
    if (activeTable === 'incidents') {
      return ['All', 'Open', 'In Progress', 'Waiting on User', 'Resolved'];
    }
    if (activeTable === 'assets') {
      return ['All', 'Active', 'Maintenance', 'In Stock', 'Decommissioned'];
    }
    if (activeTable === 'changes') {
      return ['All', 'Draft', 'CAB Review', 'Scheduled', 'Completed'];
    }
    return ['All', 'Enabled', 'Disabled'];
  }, [activeTable]);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = snapshot.incidents.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      const asset = item.linkedAssetId ? assetMap.get(item.linkedAssetId) : undefined;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.requesterName.toLowerCase().includes(q) ||
        (asset ? asset.assetTag.toLowerCase().includes(q) : false)
      );
    });
    return sortAsc ? [...list].reverse() : list;
  }, [snapshot.incidents, statusFilter, searchQuery, assetMap, sortAsc]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = snapshot.assets.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.assetTag.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.ownerName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
    return sortAsc ? [...list].reverse() : list;
  }, [snapshot.assets, statusFilter, searchQuery, sortAsc]);

  const filteredChanges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = snapshot.changes.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      const asset = item.linkedAssetId ? assetMap.get(item.linkedAssetId) : undefined;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (asset ? asset.assetTag.toLowerCase().includes(q) : false)
      );
    });
    return sortAsc ? [...list].reverse() : list;
  }, [snapshot.changes, statusFilter, searchQuery, assetMap, sortAsc]);

  const filteredAutomations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.automations.filter((item) => {
      if (statusFilter === 'Enabled' && !item.enabled) return false;
      if (statusFilter === 'Disabled' && item.enabled) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.triggerDescription.toLowerCase().includes(q)
      );
    });
  }, [snapshot.automations, statusFilter, searchQuery]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="flex h-11 items-center gap-4 border-b border-slate-100 px-4 last:border-b-0 dark:border-slate-800/70"
            >
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 flex-1 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* SeaTable View & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          {(activeTable === 'incidents' || activeTable === 'changes') && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onSwitchView('grid')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'grid'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchView('kanban')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'kanban'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Kanban className="h-3.5 w-3.5" />
                <span>Kanban</span>
              </button>
            </div>
          )}

          {activeTable === 'assets' && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onSwitchView('grid')}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm whitespace-nowrap shrink-0 dark:bg-slate-900 dark:text-slate-100"
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>CMDB Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchView('topology')}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-slate-100"
              >
                <Network className="h-3.5 w-3.5" />
                <span>Asset Topology</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onStatusFilterChange(tab)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter rows..."
              aria-label="Filter table rows"
              className="w-44 rounded-md border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:w-56 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-900"
            />
          </div>

          {activeTable === 'automations' ? (
            <button
              type="button"
              onClick={() => void onRunAutomations()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Play className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              <span>Run Rules Now</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSortAsc((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Toggle row sort order"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>{sortAsc ? 'Oldest' : 'Newest'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main High-Density SeaTable Spreadsheet Grid */}
      <div className="flex-1 overflow-auto bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
        {activeTable === 'incidents' && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {filteredIncidents.length === 0 ? (
              <EmptyGridState
                title="No matching tickets in this view"
                description="Adjust your status filter or search query, or log a new incident into the SeaTable base."
                actionLabel="New Ticket"
                onClear={() => {
                  onSearchChange('');
                  onStatusFilterChange('All');
                }}
                onCreate={onOpenCreateModal}
              />
            ) : (
              <table className="w-full min-w-[1040px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
                    <th className="w-28 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Record ID
                    </th>
                    <th className="min-w-[280px] border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Summary
                    </th>
                    <th className="w-36 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Status
                    </th>
                    <th className="w-32 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Priority
                    </th>
                    <th className="w-40 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Category
                    </th>
                    <th className="w-44 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Assignee
                    </th>
                    <th className="w-44 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Linked Asset
                    </th>
                    <th className="w-36 px-3 py-2.5 text-right">SLA Window</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIncidents.map((inc) => {
                    const sla = formatSlaRemaining(inc.slaRemainingMinutes, inc.status);
                    const linkedAsset = inc.linkedAssetId
                      ? assetMap.get(inc.linkedAssetId)
                      : undefined;
                    const assignee = inc.assigneeId ? teamMap.get(inc.assigneeId) : undefined;
                    const slaToneClass =
                      sla.tone === 'critical'
                        ? 'text-red-700 font-semibold dark:text-red-400'
                        : sla.tone === 'warning'
                          ? 'text-amber-700 font-medium dark:text-amber-400'
                          : sla.tone === 'resolved'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-400';

                    return (
                      <tr
                        key={inc.id}
                        className="group border-b border-slate-200/80 transition-colors last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40"
                      >
                        <td className="border-r border-slate-200/80 px-3 py-2 font-mono text-xs tabular-nums text-slate-600 dark:border-slate-800 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => onSelectRecord({ table: 'incidents', id: inc.id })}
                            className="hover:text-blue-700 hover:underline dark:hover:text-blue-400"
                          >
                            {inc.id}
                          </button>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => onSelectRecord({ table: 'incidents', id: inc.id })}
                            className="flex w-full items-center justify-between gap-2 text-left font-medium text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                          >
                            <span className="truncate">{inc.title}</span>
                            <span className="shrink-0 text-xs font-normal text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
                              Open
                            </span>
                          </button>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {inc.type} · {inc.requesterName} ({inc.requesterDept})
                          </div>
                        </td>
                        <td className="border-r border-slate-200/80 px-2 py-1.5 dark:border-slate-800">
                          <select
                            aria-label={`Status for ${inc.id}`}
                            value={inc.status}
                            onChange={(e) =>
                              void onUpdateIncident(inc.id, {
                                status: e.target.value as IncidentStatus,
                              })
                            }
                            className={`w-full cursor-pointer rounded bg-transparent px-1.5 py-1 text-xs font-medium focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none dark:focus:bg-slate-900 ${getIncidentStatusToneClass(inc.status)}`}
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Waiting on User">Waiting on User</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </td>
                        <td className="border-r border-slate-200/80 px-2 py-1.5 dark:border-slate-800">
                          <select
                            aria-label={`Priority for ${inc.id}`}
                            value={inc.priority}
                            onChange={(e) =>
                              void onUpdateIncident(inc.id, {
                                priority: e.target.value as IncidentPriority,
                              })
                            }
                            className={`w-full cursor-pointer rounded bg-transparent px-1.5 py-1 text-xs focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none dark:focus:bg-slate-900 ${getPriorityToneClass(inc.priority)}`}
                          >
                            <option value="P1 Critical">P1 Critical</option>
                            <option value="P2 High">P2 High</option>
                            <option value="P3 Medium">P3 Medium</option>
                            <option value="P4 Low">P4 Low</option>
                          </select>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                          {inc.category}
                        </td>
                        <td className="border-r border-slate-200/80 px-2.5 py-1.5 dark:border-slate-800">
                          <div className="flex items-center gap-2">
                            <TeamAvatar member={assignee} size="sm" />
                            <select
                              aria-label={`Assignee for ${inc.id}`}
                              value={inc.assigneeId ?? ''}
                              onChange={(e) =>
                                void onUpdateIncident(inc.id, {
                                  assigneeId: e.target.value || null,
                                })
                              }
                              className="min-w-0 flex-1 cursor-pointer truncate rounded bg-transparent py-1 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none dark:text-slate-200 dark:focus:bg-slate-900"
                            >
                              <option value="">Unassigned</option>
                              {snapshot.team.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 dark:border-slate-800">
                          {linkedAsset ? (
                            <button
                              type="button"
                              onClick={() =>
                                onSelectRecord({ table: 'assets', id: linkedAsset.id })
                              }
                              className="inline-flex max-w-full items-center gap-1 font-mono text-xs text-blue-700 hover:underline dark:text-blue-400"
                              title={linkedAsset.name}
                            >
                              <span className="truncate">{linkedAsset.assetTag}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-mono text-xs tabular-nums ${slaToneClass}`}
                        >
                          {sla.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTable === 'assets' && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {filteredAssets.length === 0 ? (
              <EmptyGridState
                title="No assets match this filter"
                description="Reset filters or register a new hardware device, server, or SaaS license in the CMDB table."
                actionLabel="Add Asset"
                onClear={() => {
                  onSearchChange('');
                  onStatusFilterChange('All');
                }}
                onCreate={onOpenCreateModal}
              />
            ) : (
              <table className="w-full min-w-[1040px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
                    <th className="w-36 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Asset Tag
                    </th>
                    <th className="min-w-[240px] border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Configuration Item
                    </th>
                    <th className="w-32 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Status
                    </th>
                    <th className="w-36 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Type
                    </th>
                    <th className="w-40 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Owner / Location
                    </th>
                    <th className="w-32 border-r border-slate-200 px-3 py-2.5 text-right dark:border-slate-800">
                      Open Tickets
                    </th>
                    <th className="w-32 border-r border-slate-200 px-3 py-2.5 text-right dark:border-slate-800">
                      Warranty
                    </th>
                    <th className="w-28 px-3 py-2.5 text-right">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map((asset) => {
                    const openTickets = incidentLinkCounts.get(asset.id) ?? 0;
                    return (
                      <tr
                        key={asset.id}
                        className="border-b border-slate-200/80 transition-colors last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40"
                      >
                        <td className="border-r border-slate-200/80 px-3 py-2 font-mono text-xs tabular-nums text-slate-700 dark:border-slate-800 dark:text-slate-300">
                          <button
                            type="button"
                            onClick={() => onSelectRecord({ table: 'assets', id: asset.id })}
                            className="font-medium hover:text-blue-700 hover:underline dark:hover:text-blue-400"
                          >
                            {asset.assetTag}
                          </button>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => onSelectRecord({ table: 'assets', id: asset.id })}
                            className="text-left font-medium text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                          >
                            {asset.name}
                          </button>
                          <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {asset.serialOrHost}
                          </div>
                        </td>
                        <td className="border-r border-slate-200/80 px-2 py-1.5 dark:border-slate-800">
                          <select
                            aria-label={`Status for ${asset.assetTag}`}
                            value={asset.status}
                            onChange={(e) =>
                              void onUpdateAsset(asset.id, {
                                status: e.target.value as AssetStatus,
                              })
                            }
                            className={`w-full cursor-pointer rounded bg-transparent px-1.5 py-1 text-xs font-medium focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none dark:focus:bg-slate-900 ${getAssetStatusToneClass(asset.status)}`}
                          >
                            <option value="Active">Active</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="In Stock">In Stock</option>
                            <option value="Decommissioned">Decommissioned</option>
                          </select>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                          {asset.assetType}
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 text-xs dark:border-slate-800">
                          <div className="text-slate-900 dark:text-slate-100">{asset.ownerName}</div>
                          <div className="text-slate-500 dark:text-slate-400">{asset.location}</div>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 text-right font-mono text-xs tabular-nums dark:border-slate-800">
                          {openTickets > 0 ? (
                            <button
                              type="button"
                              onClick={() => onSelectRecord({ table: 'assets', id: asset.id })}
                              className="font-semibold text-amber-700 hover:underline dark:text-amber-400"
                            >
                              {openTickets} open
                            </button>
                          ) : (
                            <span className="text-slate-400">0</span>
                          )}
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-600 dark:border-slate-800 dark:text-slate-400">
                          {formatDateOnly(asset.warrantyExpiry)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                          ${asset.costValue.toLocaleString('en-US')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTable === 'changes' && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {filteredChanges.length === 0 ? (
              <EmptyGridState
                title="No change requests found"
                description="Adjust your filter or schedule a new infrastructure change request."
                actionLabel="New Change"
                onClear={() => {
                  onSearchChange('');
                  onStatusFilterChange('All');
                }}
                onCreate={onOpenCreateModal}
              />
            ) : (
              <table className="w-full min-w-[980px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
                    <th className="w-28 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Change ID
                    </th>
                    <th className="min-w-[260px] border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Change Title
                    </th>
                    <th className="w-36 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Stage
                    </th>
                    <th className="w-28 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Risk
                    </th>
                    <th className="w-40 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Linked Asset
                    </th>
                    <th className="w-44 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Change Owner
                    </th>
                    <th className="w-40 px-3 py-2.5 text-right">Window Start</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredChanges.map((chg) => {
                    const asset = chg.linkedAssetId ? assetMap.get(chg.linkedAssetId) : undefined;
                    const owner = chg.ownerId ? teamMap.get(chg.ownerId) : undefined;
                    return (
                      <tr
                        key={chg.id}
                        className="border-b border-slate-200/80 transition-colors last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40"
                      >
                        <td className="border-r border-slate-200/80 px-3 py-2 font-mono text-xs tabular-nums text-slate-600 dark:border-slate-800 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => onSelectRecord({ table: 'changes', id: chg.id })}
                            className="hover:text-blue-700 hover:underline dark:hover:text-blue-400"
                          >
                            {chg.id}
                          </button>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => onSelectRecord({ table: 'changes', id: chg.id })}
                            className="text-left font-medium text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                          >
                            {chg.title}
                          </button>
                          <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            Approvers:{' '}
                            {chg.approvers.length > 0 ? chg.approvers.join(', ') : 'Pending CAB'}
                          </div>
                        </td>
                        <td className="border-r border-slate-200/80 px-2 py-1.5 dark:border-slate-800">
                          <select
                            aria-label={`Stage for ${chg.id}`}
                            value={chg.status}
                            onChange={(e) =>
                              void onUpdateChange(chg.id, {
                                status: e.target.value as ChangeStatus,
                              })
                            }
                            className={`w-full cursor-pointer rounded bg-transparent px-1.5 py-1 text-xs font-medium focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none dark:focus:bg-slate-900 ${getChangeStatusToneClass(chg.status)}`}
                          >
                            <option value="Draft">Draft</option>
                            <option value="CAB Review">CAB Review</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td className="border-r border-slate-200/80 px-2 py-1.5 dark:border-slate-800">
                          <select
                            aria-label={`Risk for ${chg.id}`}
                            value={chg.risk}
                            onChange={(e) =>
                              void onUpdateChange(chg.id, {
                                risk: e.target.value as ChangeRisk,
                              })
                            }
                            className={`w-full cursor-pointer rounded bg-transparent px-1.5 py-1 text-xs focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none dark:focus:bg-slate-900 ${getRiskToneClass(chg.risk)}`}
                          >
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 dark:border-slate-800">
                          {asset ? (
                            <button
                              type="button"
                              onClick={() => onSelectRecord({ table: 'assets', id: asset.id })}
                              className="inline-flex items-center gap-1 font-mono text-xs text-blue-700 hover:underline dark:text-blue-400"
                            >
                              <span>{asset.assetTag}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="border-r border-slate-200/80 px-3 py-2 dark:border-slate-800">
                          <div className="flex items-center gap-2">
                            <TeamAvatar member={owner} size="sm" />
                            <span className="truncate text-xs text-slate-800 dark:text-slate-200">
                              {owner?.name ?? 'Unassigned'}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                          {formatShortDateTime(chg.windowStart)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTable === 'automations' && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {filteredAutomations.length === 0 ? (
              <EmptyGridState
                title="No automation rules match"
                description="Create a SeaTable trigger-action rule to automatically route tickets or escalate SLA breaches."
                actionLabel="New Rule"
                onClear={() => {
                  onSearchChange('');
                  onStatusFilterChange('All');
                }}
                onCreate={onOpenCreateModal}
              />
            ) : (
              <table className="w-full min-w-[920px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
                    <th className="w-24 border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Rule ID
                    </th>
                    <th className="min-w-[220px] border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Rule Name
                    </th>
                    <th className="min-w-[240px] border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Trigger Condition
                    </th>
                    <th className="min-w-[210px] border-r border-slate-200 px-3 py-2.5 dark:border-slate-800">
                      Automated Action
                    </th>
                    <th className="w-24 border-r border-slate-200 px-3 py-2.5 text-right dark:border-slate-800">
                      Runs
                    </th>
                    <th className="w-36 border-r border-slate-200 px-3 py-2.5 text-right dark:border-slate-800">
                      Last Run
                    </th>
                    <th className="w-24 px-3 py-2.5 text-center">Active</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAutomations.map((rule) => (
                    <tr
                      key={rule.id}
                      className="border-b border-slate-200/80 transition-colors last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40"
                    >
                      <td className="border-r border-slate-200/80 px-3 py-2.5 font-mono text-xs tabular-nums text-slate-600 dark:border-slate-800 dark:text-slate-400">
                        {rule.id}
                      </td>
                      <td className="border-r border-slate-200/80 px-3 py-2.5 font-medium text-slate-900 dark:border-slate-800 dark:text-slate-100">
                        {rule.name}
                      </td>
                      <td className="border-r border-slate-200/80 px-3 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        {rule.triggerDescription}
                      </td>
                      <td className="border-r border-slate-200/80 px-3 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-200">
                        {rule.actionDescription}
                      </td>
                      <td className="border-r border-slate-200/80 px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 dark:border-slate-800 dark:text-slate-300">
                        {rule.runCount}
                      </td>
                      <td className="border-r border-slate-200/80 px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        {formatShortDateTime(rule.lastTriggered)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={rule.enabled}
                          aria-label={`Toggle ${rule.name}`}
                          onClick={() => void onToggleAutomation(rule.id, !rule.enabled)}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            rule.enabled
                              ? 'bg-blue-700 dark:bg-blue-600'
                              : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              rule.enabled ? 'translate-x-4.5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyGridState({
  title,
  description,
  actionLabel,
  onClear,
  onCreate,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onClear: () => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onClear}
          className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Reset Filters
        </button>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{actionLabel}</span>
        </button>
      </div>
    </div>
  );
}
