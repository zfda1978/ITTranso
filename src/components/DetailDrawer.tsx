import { useState, type FormEvent } from 'react';
import { ExternalLink, Plus, Trash2, X } from 'lucide-react';
import type {
  AssetStatus,
  BaseSnapshot,
  ChangeRisk,
  ChangeStatus,
  IncidentCategory,
  IncidentPriority,
  IncidentStatus,
} from '../types/itsm';
import {
  formatDateOnly,
  formatShortDateTime,
  formatSlaRemaining,
  getAssetStatusToneClass,
  getIncidentStatusToneClass,
  getPriorityToneClass,
} from '../utils/itsmFormat';
import type { SelectedRecord } from './GridView';
import { TeamAvatar } from './TeamAvatar';

interface DetailDrawerProps {
  snapshot: BaseSnapshot;
  selected: SelectedRecord | null;
  onClose: () => void;
  onSelectRecord: (record: SelectedRecord) => void;
  onUpdateIncident: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onDeleteIncident: (id: string) => Promise<void>;
  onUpdateAsset: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onDeleteAsset: (id: string) => Promise<void>;
  onUpdateChange: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onDeleteChange: (id: string) => Promise<void>;
  onLogIncidentForAsset: (assetId: string) => void;
}

export function DetailDrawer({
  snapshot,
  selected,
  onClose,
  onSelectRecord,
  onUpdateIncident,
  onDeleteIncident,
  onUpdateAsset,
  onDeleteAsset,
  onUpdateChange,
  onDeleteChange,
  onLogIncidentForAsset,
}: DetailDrawerProps) {
  const [noteText, setNoteText] = useState('');

  if (!selected) return null;

  const incident =
    selected.table === 'incidents'
      ? snapshot.incidents.find((i) => i.id === selected.id)
      : undefined;
  const asset =
    selected.table === 'assets'
      ? snapshot.assets.find((a) => a.id === selected.id)
      : undefined;
  const change =
    selected.table === 'changes'
      ? snapshot.changes.find((c) => c.id === selected.id)
      : undefined;

  if (!incident && !asset && !change) return null;

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!incident || !noteText.trim()) return;
    await onUpdateIncident(incident.id, {
      newWorkNote: { author: snapshot.team[0]?.name || 'Elena Rostova', text: noteText.trim() },
    });
    setNoteText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Record details"
        className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
              {selected.id}
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {selected.table === 'incidents'
                ? 'Incidents & Tickets'
                : selected.table === 'assets'
                  ? 'IT Assets CMDB'
                  : 'Change Requests'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Close detail panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {incident && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  {incident.title}
                </h2>
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {incident.type} · Reported by {incident.requesterName} ({incident.requesterDept}) · Created{' '}
                  {formatShortDateTime(incident.createdAt)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-5 dark:border-slate-800">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Status
                  </span>
                  <select
                    value={incident.status}
                    onChange={(e) =>
                      void onUpdateIncident(incident.id, {
                        status: e.target.value as IncidentStatus,
                      })
                    }
                    className={`mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 ${getIncidentStatusToneClass(incident.status)}`}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Waiting on User">Waiting on User</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Priority
                  </span>
                  <select
                    value={incident.priority}
                    onChange={(e) =>
                      void onUpdateIncident(incident.id, {
                        priority: e.target.value as IncidentPriority,
                      })
                    }
                    className={`mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 ${getPriorityToneClass(incident.priority)}`}
                  >
                    <option value="P1 Critical">P1 Critical</option>
                    <option value="P2 High">P2 High</option>
                    <option value="P3 Medium">P3 Medium</option>
                    <option value="P4 Low">P4 Low</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Assignee
                  </span>
                  <select
                    value={incident.assigneeId ?? ''}
                    onChange={(e) =>
                      void onUpdateIncident(incident.id, {
                        assigneeId: e.target.value || null,
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">Unassigned</option>
                    {snapshot.team.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.team})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Category
                  </span>
                  <select
                    value={incident.category}
                    onChange={(e) =>
                      void onUpdateIncident(incident.id, {
                        category: e.target.value as IncidentCategory,
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Network">Network</option>
                    <option value="Identity & SSO">Identity & SSO</option>
                    <option value="Endpoint Hardware">Endpoint Hardware</option>
                    <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    <option value="Access & Licensing">Access & Licensing</option>
                  </select>
                </label>

                <label className="col-span-2 block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Linked CMDB Asset
                  </span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <select
                      value={incident.linkedAssetId ?? ''}
                      onChange={(e) =>
                        void onUpdateIncident(incident.id, {
                          linkedAssetId: e.target.value || null,
                        })
                      }
                      className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="">No linked asset</option>
                      {snapshot.assets.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.assetTag} — {a.name}
                        </option>
                      ))}
                    </select>
                    {incident.linkedAssetId && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectRecord({ table: 'assets', id: incident.linkedAssetId! })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-slate-50 dark:border-slate-700 dark:text-blue-400 dark:hover:bg-slate-800"
                      >
                        <span>Inspect</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  SLA Target: {incident.slaTargetHours}h
                </span>
                <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                  {formatSlaRemaining(incident.slaRemainingMinutes, incident.status).label}
                </span>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Technical Description
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {incident.description || 'No description provided.'}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Work Notes ({incident.workNotes.length})
                </h3>
                <form onSubmit={(e) => void handleNoteSubmit(e)} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add triage note or resolution update..."
                    className="flex-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    Post
                  </button>
                </form>

                <div className="mt-4 space-y-3">
                  {incident.workNotes.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No work notes recorded yet.
                    </p>
                  ) : (
                    incident.workNotes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-md border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {note.author}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                            {formatShortDateTime(note.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {note.text}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {asset && (
            <div className="space-y-6">
              <div>
                <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {asset.assetTag} · {asset.assetType}
                </div>
                <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {asset.name}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-5 dark:border-slate-800">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Lifecycle Status
                  </span>
                  <select
                    value={asset.status}
                    onChange={(e) =>
                      void onUpdateAsset(asset.id, { status: e.target.value as AssetStatus })
                    }
                    className={`mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 ${getAssetStatusToneClass(asset.status)}`}
                  >
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    IT Custodian
                  </span>
                  <select
                    value={asset.custodianId ?? ''}
                    onChange={(e) =>
                      void onUpdateAsset(asset.id, { custodianId: e.target.value || null })
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">Unassigned</option>
                    {snapshot.team.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Serial / Hostname
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-900 dark:text-slate-100">
                    {asset.serialOrHost}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Owner & Location
                  </div>
                  <div className="mt-1 text-xs text-slate-900 dark:text-slate-100">
                    {asset.ownerName} · {asset.location}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Warranty Expiry
                  </div>
                  <div className="mt-1 font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                    {formatDateOnly(asset.warrantyExpiry)}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Replacement Value
                  </div>
                  <div className="mt-1 font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                    ${asset.costValue.toLocaleString('en-US')}
                  </div>
                </div>
              </div>

              {/* Reverse Relational Lookup: Linked Incidents */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Linked Incidents & Requests
                  </h3>
                  <button
                    type="button"
                    onClick={() => onLogIncidentForAsset(asset.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Log Incident</span>
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {snapshot.incidents.filter((i) => i.linkedAssetId === asset.id).length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No incidents linked to this configuration item.
                    </p>
                  ) : (
                    snapshot.incidents
                      .filter((i) => i.linkedAssetId === asset.id)
                      .map((inc) => (
                        <button
                          key={inc.id}
                          type="button"
                          onClick={() => onSelectRecord({ table: 'incidents', id: inc.id })}
                          className="flex w-full items-center justify-between rounded-md border border-slate-200 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                              {inc.title}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {inc.id} · {inc.priority}
                            </div>
                          </div>
                          <span className={`shrink-0 text-xs font-medium ${getIncidentStatusToneClass(inc.status)}`}>
                            {inc.status}
                          </span>
                        </button>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {change && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  {change.title}
                </h2>
                <div className="mt-2 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  Maintenance Window: {formatShortDateTime(change.windowStart)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-5 dark:border-slate-800">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Stage
                  </span>
                  <select
                    value={change.status}
                    onChange={(e) =>
                      void onUpdateChange(change.id, { status: e.target.value as ChangeStatus })
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Draft">Draft</option>
                    <option value="CAB Review">CAB Review</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    Risk Level
                  </span>
                  <select
                    value={change.risk}
                    onChange={(e) =>
                      void onUpdateChange(change.id, { risk: e.target.value as ChangeRisk })
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </label>

                <div className="col-span-2">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Change Owner
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <TeamAvatar
                      member={snapshot.team.find((m) => m.id === change.ownerId)}
                      size="sm"
                    />
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {snapshot.team.find((m) => m.id === change.ownerId)?.name ?? 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Rollback Plan
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {change.rollbackPlan}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3.5 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              if (selected.table === 'incidents') void onDeleteIncident(selected.id);
              if (selected.table === 'assets') void onDeleteAsset(selected.id);
              if (selected.table === 'changes') void onDeleteChange(selected.id);
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Record</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
