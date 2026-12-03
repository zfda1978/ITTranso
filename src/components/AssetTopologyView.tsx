import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  GitPullRequest,
  Laptop,
  Network,
  Plus,
  Search,
  Server,
  Shield,
  Cloud,
  Table2,
  X,
} from 'lucide-react';
import type {
  AssetStatus,
  AssetType,
  BaseSnapshot,
  ChangeRequest,
  ITAsset,
  Incident,
  ViewMode,
} from '../types/itsm';
import {
  formatShortDateTime,
  formatSlaRemaining,
  getAssetStatusToneClass,
  getChangeStatusToneClass,
  getIncidentStatusToneClass,
  getPriorityToneClass,
  getRiskToneClass,
} from '../utils/itsmFormat';
import type { SelectedRecord } from './GridView';
import { TeamAvatar } from './TeamAvatar';

interface AssetTopologyViewProps {
  snapshot: BaseSnapshot;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSwitchView: (view: ViewMode) => void;
  onSelectRecord: (record: SelectedRecord) => void;
  onUpdateAsset: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onLogIncidentForAsset: (assetId: string) => void;
}

type ActivityItem =
  | {
      kind: 'incident';
      id: string;
      title: string;
      status: string;
      urgencyLabel: string;
      severity: 'critical' | 'warning' | 'normal' | 'resolved';
      linkedAssetId: string | null;
      ownerId: string | null;
      meta: string;
      raw: Incident;
    }
  | {
      kind: 'change';
      id: string;
      title: string;
      status: string;
      urgencyLabel: string;
      severity: 'critical' | 'warning' | 'normal' | 'resolved';
      linkedAssetId: string | null;
      ownerId: string | null;
      meta: string;
      raw: ChangeRequest;
    };

const ASSET_TYPE_FILTERS: ('All' | AssetType)[] = [
  'All',
  'Network Switch',
  'Server',
  'Security Appliance',
  'SaaS License',
  'Laptop',
];

function getAssetIcon(assetType: AssetType) {
  switch (assetType) {
    case 'Network Switch':
      return Network;
    case 'Server':
      return Server;
    case 'Security Appliance':
      return Shield;
    case 'SaaS License':
      return Cloud;
    case 'Laptop':
    default:
      return Laptop;
  }
}

export function AssetTopologyView({
  snapshot,
  searchQuery,
  onSearchChange,
  onSwitchView,
  onSelectRecord,
  onUpdateAsset,
  onLogIncidentForAsset,
}: AssetTopologyViewProps) {
  const [typeFilter, setTypeFilter] = useState<'All' | AssetType>('All');
  const [includeResolved, setIncludeResolved] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [hoveredAssetId, setHoveredAssetId] = useState<string | null>(null);
  const [hoveredActivityId, setHoveredActivityId] = useState<string | null>(null);

  const teamMap = useMemo(() => new Map(snapshot.team.map((m) => [m.id, m])), [snapshot.team]);

  const activities = useMemo<ActivityItem[]>(() => {
    const list: ActivityItem[] = [];

    for (const inc of snapshot.incidents) {
      const isResolved = inc.status === 'Resolved';
      if (!includeResolved && isResolved) continue;
      const sla = formatSlaRemaining(inc.slaRemainingMinutes, inc.status);
      const severity: ActivityItem['severity'] = isResolved
        ? 'resolved'
        : inc.priority === 'P1 Critical' || sla.tone === 'critical'
          ? 'critical'
          : inc.priority === 'P2 High' || sla.tone === 'warning'
            ? 'warning'
            : 'normal';

      list.push({
        kind: 'incident',
        id: inc.id,
        title: inc.title,
        status: inc.status,
        urgencyLabel: `${inc.priority} · ${sla.label}`,
        severity,
        linkedAssetId: inc.linkedAssetId,
        ownerId: inc.assigneeId,
        meta: `${inc.type} · ${inc.requesterName}`,
        raw: inc,
      });
    }

    for (const chg of snapshot.changes) {
      const isDone = chg.status === 'Completed';
      if (!includeResolved && isDone) continue;
      const severity: ActivityItem['severity'] = isDone
        ? 'resolved'
        : chg.risk === 'High'
          ? 'critical'
          : chg.risk === 'Medium'
            ? 'warning'
            : 'normal';

      list.push({
        kind: 'change',
        id: chg.id,
        title: chg.title,
        status: chg.status,
        urgencyLabel: `${chg.risk} Risk · ${formatShortDateTime(chg.windowStart)}`,
        severity,
        linkedAssetId: chg.linkedAssetId,
        ownerId: chg.ownerId,
        meta: `Change Request · ${chg.status}`,
        raw: chg,
      });
    }

    const order: Record<ActivityItem['severity'], number> = {
      critical: 0,
      warning: 1,
      normal: 2,
      resolved: 3,
    };
    return list.sort((a, b) => order[a.severity] - order[b.severity]);
  }, [snapshot.incidents, snapshot.changes, includeResolved]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.assets.filter((asset) => {
      if (typeFilter !== 'All' && asset.assetType !== typeFilter) return false;
      if (!q) return true;
      const linkedMatches = activities.some(
        (act) =>
          act.linkedAssetId === asset.id &&
          (act.id.toLowerCase().includes(q) || act.title.toLowerCase().includes(q)),
      );
      return (
        linkedMatches ||
        asset.assetTag.toLowerCase().includes(q) ||
        asset.name.toLowerCase().includes(q) ||
        asset.location.toLowerCase().includes(q) ||
        asset.ownerName.toLowerCase().includes(q)
      );
    });
  }, [snapshot.assets, typeFilter, searchQuery, activities]);

  // Split assets into Tier 1 (Core Infra, Network, Security, SaaS) & Tier 2 (Endpoints & Stock)
  const coreAssets = useMemo(
    () => filteredAssets.filter((a) => a.assetType !== 'Laptop'),
    [filteredAssets],
  );
  const endpointAssets = useMemo(
    () => filteredAssets.filter((a) => a.assetType === 'Laptop'),
    [filteredAssets],
  );

  // Filter activities linked to currently visible assets (plus unlinked if searching/all)
  const visibleAssetIds = useMemo(() => new Set(filteredAssets.map((a) => a.id)), [filteredAssets]);
  const visibleActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activities.filter((act) => {
      if (act.linkedAssetId && !visibleAssetIds.has(act.linkedAssetId)) return false;
      if (!q) return true;
      const asset = filteredAssets.find((a) => a.id === act.linkedAssetId);
      return (
        act.id.toLowerCase().includes(q) ||
        act.title.toLowerCase().includes(q) ||
        (asset ? asset.assetTag.toLowerCase().includes(q) : false)
      );
    });
  }, [activities, visibleAssetIds, filteredAssets, searchQuery]);

  // Compute SVG Node Coordinates cleanly for deterministic zero-overlap curved connectors
  const layout = useMemo(() => {
    const CARD_W = 248;
    const CARD_H = 82;
    const ACT_W = 276;
    const ACT_H = 74;
    const ROW_GAP = 16;
    const TOP_PAD = 54;

    const COL_CORE_X = 24;
    const COL_END_X = 336;
    const COL_ACT_X = 660;

    const positions = new Map<
      string,
      { x: number; y: number; w: number; h: number; tier: 'core' | 'endpoint' | 'activity' }
    >();

    coreAssets.forEach((asset, idx) => {
      positions.set(asset.id, {
        x: COL_CORE_X,
        y: TOP_PAD + idx * (CARD_H + ROW_GAP),
        w: CARD_W,
        h: CARD_H,
        tier: 'core',
      });
    });

    endpointAssets.forEach((asset, idx) => {
      positions.set(asset.id, {
        x: COL_END_X,
        y: TOP_PAD + idx * (CARD_H + ROW_GAP),
        w: CARD_W,
        h: CARD_H,
        tier: 'endpoint',
      });
    });

    visibleActivities.forEach((act, idx) => {
      positions.set(act.id, {
        x: COL_ACT_X,
        y: TOP_PAD + idx * (ACT_H + 14),
        w: ACT_W,
        h: ACT_H,
        tier: 'activity',
      });
    });

    const maxCoreY = TOP_PAD + Math.max(1, coreAssets.length) * (CARD_H + ROW_GAP);
    const maxEndY = TOP_PAD + Math.max(1, endpointAssets.length) * (CARD_H + ROW_GAP);
    const maxActY = TOP_PAD + Math.max(1, visibleActivities.length) * (ACT_H + 14);
    const canvasHeight = Math.max(460, maxCoreY, maxEndY, maxActY) + 32;
    const canvasWidth = COL_ACT_X + ACT_W + 28;

    return {
      positions,
      canvasWidth,
      canvasHeight,
      COL_CORE_X,
      COL_END_X,
      COL_ACT_X,
    };
  }, [coreAssets, endpointAssets, visibleActivities]);

  // Infrastructure-to-Endpoint structural relationships (e.g. CrowdStrike EDR protects laptops, Okta SSO serves endpoints)
  const infraDependencies = useMemo(() => {
    const edges: { id: string; fromId: string; toId: string; label: string }[] = [];
    const edr = coreAssets.find((a) => a.assetTag === 'SEC-CS-EDR');
    const okta = coreAssets.find((a) => a.assetTag === 'CLD-OKTA-ENT');
    const berlinSwitch = coreAssets.find((a) => a.assetTag === 'BER-CORE-MX250');

    for (const ep of endpointAssets) {
      if (edr) {
        edges.push({ id: `dep-${edr.id}-${ep.id}`, fromId: edr.id, toId: ep.id, label: 'EDR' });
      }
      if (berlinSwitch && ep.location === 'Berlin Hub') {
        edges.push({
          id: `dep-${berlinSwitch.id}-${ep.id}`,
          fromId: berlinSwitch.id,
          toId: ep.id,
          label: 'LAN',
        });
      }
      if (okta && ep.status === 'Active') {
        edges.push({ id: `dep-${okta.id}-${ep.id}`, fromId: okta.id, toId: ep.id, label: 'SSO' });
      }
    }
    return edges;
  }, [coreAssets, endpointAssets]);

  const activeFocusAssetId = hoveredAssetId ?? selectedAssetId;

  const isAssetHighlighted = (assetId: string): boolean => {
    if (hoveredActivityId) {
      const act = visibleActivities.find((a) => a.id === hoveredActivityId);
      return act?.linkedAssetId === assetId;
    }
    if (!activeFocusAssetId) return true;
    if (activeFocusAssetId === assetId) return true;
    return infraDependencies.some(
      (e) =>
        (e.fromId === activeFocusAssetId && e.toId === assetId) ||
        (e.toId === activeFocusAssetId && e.fromId === assetId),
    );
  };

  const isActivityHighlighted = (act: ActivityItem): boolean => {
    if (hoveredActivityId) return hoveredActivityId === act.id;
    if (!activeFocusAssetId) return true;
    return act.linkedAssetId === activeFocusAssetId;
  };

  const focusedAsset: ITAsset | undefined = selectedAssetId
    ? snapshot.assets.find((a) => a.id === selectedAssetId)
    : undefined;

  const focusedAssetActivities = useMemo(() => {
    if (!focusedAsset) return [];
    return activities.filter((a) => a.linkedAssetId === focusedAsset.id);
  }, [focusedAsset, activities]);

  const linkedAssetCount = useMemo(() => {
    const set = new Set(activities.map((a) => a.linkedAssetId).filter(Boolean));
    return set.size;
  }, [activities]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onSwitchView('grid')}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>CMDB Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchView('topology')}
              className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm whitespace-nowrap shrink-0 dark:bg-slate-900 dark:text-slate-100"
            >
              <Network className="h-3.5 w-3.5" />
              <span>Asset Topology</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {ASSET_TYPE_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTypeFilter(f)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === f
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 select-none dark:text-slate-300">
            <input
              type="checkbox"
              checked={includeResolved}
              onChange={(e) => setIncludeResolved(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Show Closed Activity</span>
          </label>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Find asset or ticket..."
              aria-label="Filter topology assets and activity"
              className="w-44 rounded-md border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:w-52 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Summary & Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 sm:px-6 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
          <span>{filteredAssets.length} CMDB Assets</span>
          <span aria-hidden="true">·</span>
          <span>{linkedAssetCount} with Active Links</span>
          <span aria-hidden="true">·</span>
          <span>{visibleActivities.length} Current Activity Items</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-red-600 dark:bg-red-400" aria-hidden="true" />
            <span>P1 / Security Alert</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-amber-600 dark:bg-amber-400" aria-hidden="true" />
            <span>P2 / Maintenance / CAB</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
            <span>Standard Ticket / Change</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-0.5 w-4 border-t border-dashed border-slate-400"
              aria-hidden="true"
            />
            <span>Fleet Dependency</span>
          </span>
        </div>
      </div>

      {/* Main Split: Relational Graph Canvas + Linked Activity Side Panel */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Interactive SVG + Node Topology Canvas */}
        <div className="relative flex-1 overflow-auto bg-slate-50 dark:bg-slate-950">
          {filteredAssets.length === 0 ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center p-8 text-center">
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                No assets match the current filter
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Reset the asset type filter or search term to view the topology map.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('All');
                  onSearchChange('');
                }}
                className="mt-4 rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Reset View
              </button>
            </div>
          ) : (
            <div
              className="relative"
              style={{
                width: `${layout.canvasWidth}px`,
                height: `${layout.canvasHeight}px`,
              }}
            >
              {/* Column Headers */}
              <div
                className="absolute top-4 text-xs font-semibold text-slate-500 dark:text-slate-400"
                style={{ left: `${layout.COL_CORE_X}px` }}
              >
                Core Infrastructure & Platforms ({coreAssets.length})
              </div>
              <div
                className="absolute top-4 text-xs font-semibold text-slate-500 dark:text-slate-400"
                style={{ left: `${layout.COL_END_X}px` }}
              >
                Endpoint Fleet ({endpointAssets.length})
              </div>
              <div
                className="absolute top-4 text-xs font-semibold text-slate-500 dark:text-slate-400"
                style={{ left: `${layout.COL_ACT_X}px` }}
              >
                Current Activity & Changes ({visibleActivities.length})
              </div>

              {/* SVG Bezier Relational Edges */}
              <svg
                width={layout.canvasWidth}
                height={layout.canvasHeight}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
              >
                {/* Structural Infrastructure -> Endpoint Edges */}
                {infraDependencies.map((edge) => {
                  const from = layout.positions.get(edge.fromId);
                  const to = layout.positions.get(edge.toId);
                  if (!from || !to) return null;

                  const x1 = from.x + from.w;
                  const y1 = from.y + from.h / 2;
                  const x2 = to.x;
                  const y2 = to.y + to.h / 2;
                  const cx = (x1 + x2) / 2;

                  const active =
                    !activeFocusAssetId ||
                    activeFocusAssetId === edge.fromId ||
                    activeFocusAssetId === edge.toId;

                  return (
                    <path
                      key={edge.id}
                      d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      strokeWidth={active && activeFocusAssetId ? 1.75 : 1.25}
                      strokeDasharray="4 4"
                      className={
                        active
                          ? 'stroke-slate-400/80 transition-opacity dark:stroke-slate-600'
                          : 'stroke-slate-300/25 transition-opacity dark:stroke-slate-800/30'
                      }
                    />
                  );
                })}

                {/* Asset -> Current Activity Edges */}
                {visibleActivities.map((act) => {
                  if (!act.linkedAssetId) return null;
                  const from = layout.positions.get(act.linkedAssetId);
                  const to = layout.positions.get(act.id);
                  if (!from || !to) return null;

                  const x1 = from.x + from.w;
                  const y1 = from.y + from.h / 2;
                  const x2 = to.x;
                  const y2 = to.y + to.h / 2;
                  const dx = Math.max(60, (x2 - x1) * 0.48);

                  const highlighted = isActivityHighlighted(act);
                  const strokeClass =
                    act.severity === 'critical'
                      ? 'stroke-red-600 dark:stroke-red-400'
                      : act.severity === 'warning'
                        ? 'stroke-amber-600 dark:stroke-amber-400'
                        : act.severity === 'resolved'
                          ? 'stroke-slate-400 dark:stroke-slate-600'
                          : 'stroke-blue-600 dark:stroke-blue-400';

                  return (
                    <g key={`edge-${act.id}`} style={{ opacity: highlighted ? 1 : 0.16 }}>
                      <path
                        d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`}
                        fill="none"
                        strokeWidth={highlighted && (activeFocusAssetId || hoveredActivityId) ? 2.5 : 1.75}
                        strokeDasharray={act.severity === 'resolved' ? '5 4' : undefined}
                        className={`${strokeClass} transition-opacity`}
                      />
                      <circle
                        cx={x1}
                        cy={y1}
                        r={3.5}
                        className={
                          act.severity === 'critical'
                            ? 'fill-red-600 dark:fill-red-400'
                            : act.severity === 'warning'
                              ? 'fill-amber-600 dark:fill-amber-400'
                              : act.severity === 'resolved'
                                ? 'fill-slate-400 dark:fill-slate-600'
                                : 'fill-blue-600 dark:fill-blue-400'
                        }
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r={3.5}
                        className={
                          act.severity === 'critical'
                            ? 'fill-red-600 dark:fill-red-400'
                            : act.severity === 'warning'
                              ? 'fill-amber-600 dark:fill-amber-400'
                              : act.severity === 'resolved'
                                ? 'fill-slate-400 dark:fill-slate-600'
                                : 'fill-blue-600 dark:fill-blue-400'
                        }
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Asset Nodes */}
              {filteredAssets.map((asset) => {
                const pos = layout.positions.get(asset.id);
                if (!pos) return null;
                const Icon = getAssetIcon(asset.assetType);
                const linkedActs = activities.filter((a) => a.linkedAssetId === asset.id);
                const hasCritical = linkedActs.some((a) => a.severity === 'critical');
                const hasWarning = linkedActs.some((a) => a.severity === 'warning');
                const isSelected = selectedAssetId === asset.id;
                const highlighted = isAssetHighlighted(asset.id);

                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() =>
                      setSelectedAssetId((prev) => (prev === asset.id ? null : asset.id))
                    }
                    onMouseEnter={() => setHoveredAssetId(asset.id)}
                    onMouseLeave={() => setHoveredAssetId(null)}
                    style={{
                      left: `${pos.x}px`,
                      top: `${pos.y}px`,
                      width: `${pos.w}px`,
                      height: `${pos.h}px`,
                      opacity: highlighted ? 1 : 0.3,
                    }}
                    className={`absolute flex flex-col justify-between rounded-md border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600 dark:border-blue-400 dark:bg-blue-950/50 dark:ring-blue-400'
                        : hasCritical
                          ? 'border-red-300 bg-white hover:border-red-400 dark:border-red-900/70 dark:bg-slate-900 dark:hover:border-red-700'
                          : hasWarning || asset.status === 'Maintenance'
                            ? 'border-amber-300 bg-white hover:border-amber-400 dark:border-amber-900/70 dark:bg-slate-900 dark:hover:border-amber-700'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
                        <span className="truncate">{asset.assetTag}</span>
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-medium ${getAssetStatusToneClass(asset.status)}`}
                      >
                        {asset.status}
                      </span>
                    </div>

                    <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {asset.name}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="truncate">{asset.location}</span>
                      <span
                        className={`shrink-0 font-mono tabular-nums ${
                          hasCritical
                            ? 'font-semibold text-red-700 dark:text-red-400'
                            : linkedActs.length > 0
                              ? 'font-medium text-slate-700 dark:text-slate-300'
                              : ''
                        }`}
                      >
                        {linkedActs.length} linked
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Activity Nodes */}
              {visibleActivities.map((act) => {
                const pos = layout.positions.get(act.id);
                if (!pos) return null;
                const highlighted = isActivityHighlighted(act);
                const owner = act.ownerId ? teamMap.get(act.ownerId) : undefined;

                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() =>
                      onSelectRecord({
                        table: act.kind === 'incident' ? 'incidents' : 'changes',
                        id: act.id,
                      })
                    }
                    onMouseEnter={() => setHoveredActivityId(act.id)}
                    onMouseLeave={() => setHoveredActivityId(null)}
                    style={{
                      left: `${pos.x}px`,
                      top: `${pos.y}px`,
                      width: `${pos.w}px`,
                      height: `${pos.h}px`,
                      opacity: highlighted ? 1 : 0.25,
                    }}
                    className={`absolute flex flex-col justify-between rounded-md border p-2.5 text-left transition-all ${
                      act.severity === 'critical'
                        ? 'border-red-200 bg-white hover:border-red-400 dark:border-red-900/60 dark:bg-slate-900 dark:hover:border-red-700'
                        : act.severity === 'warning'
                          ? 'border-amber-200 bg-white hover:border-amber-400 dark:border-amber-900/60 dark:bg-slate-900 dark:hover:border-amber-700'
                          : 'border-slate-200 bg-white hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="flex items-center gap-1.5 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {act.kind === 'change' ? (
                          <GitPullRequest className="h-3 w-3 shrink-0 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <AlertTriangle
                            className={`h-3 w-3 shrink-0 ${
                              act.severity === 'critical'
                                ? 'text-red-600 dark:text-red-400'
                                : act.severity === 'warning'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-slate-400'
                            }`}
                          />
                        )}
                        <span>{act.id}</span>
                      </span>
                      <span
                        className={
                          act.kind === 'incident'
                            ? `text-[11px] font-medium ${getIncidentStatusToneClass(act.raw.status)}`
                            : `text-[11px] font-medium ${getChangeStatusToneClass(act.raw.status)}`
                        }
                      >
                        {act.status}
                      </span>
                    </div>

                    <div className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                      {act.title}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                        {act.urgencyLabel}
                      </span>
                      <TeamAvatar member={owner} size="sm" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side Panel: Focused Asset & Live Activity Stream */}
        <aside
          aria-label="Linked Asset & Activity Panel"
          className="flex w-full shrink-0 flex-col border-t border-slate-200 bg-white lg:w-88 lg:border-t-0 lg:border-l dark:border-slate-800 dark:bg-slate-900"
        >
          {focusedAsset ? (
            <div className="flex h-full flex-col overflow-y-auto p-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="min-w-0">
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {focusedAsset.assetTag} · {focusedAsset.assetType}
                  </div>
                  <h2 className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {focusedAsset.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAssetId(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  title="Clear asset focus"
                  aria-label="Clear asset focus"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Location</div>
                  <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {focusedAsset.location}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Owner</div>
                  <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {focusedAsset.ownerName}
                  </div>
                </div>
                <label className="col-span-2 block">
                  <span className="block text-slate-500 dark:text-slate-400">
                    Operational State
                  </span>
                  <select
                    value={focusedAsset.status}
                    onChange={(e) =>
                      void onUpdateAsset(focusedAsset.id, {
                        status: e.target.value as AssetStatus,
                      })
                    }
                    className={`mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 ${getAssetStatusToneClass(focusedAsset.status)}`}
                  >
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </label>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Linked Activity ({focusedAssetActivities.length})
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onLogIncidentForAsset(focusedAsset.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Log Ticket</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectRecord({ table: 'assets', id: focusedAsset.id })}
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    <span>CMDB</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {focusedAssetActivities.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                    No open incidents or changes linked to this asset.
                  </p>
                ) : (
                  focusedAssetActivities.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() =>
                        onSelectRecord({
                          table: act.kind === 'incident' ? 'incidents' : 'changes',
                          id: act.id,
                        })
                      }
                      className="block w-full rounded-md border border-slate-200 p-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {act.id}
                        </span>
                        <span
                          className={
                            act.kind === 'incident'
                              ? getPriorityToneClass(act.raw.priority)
                              : getRiskToneClass(act.raw.risk)
                          }
                        >
                          {act.kind === 'incident' ? act.raw.priority : `${act.raw.risk} Risk`}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                        {act.title}
                      </div>
                      <div className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {act.status} · {act.urgencyLabel}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col overflow-y-auto p-5">
              <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Live Activity Stream
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Click any asset node to isolate its graph, or select an item below to inspect.
                </p>
              </div>

              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {visibleActivities.map((act) => {
                  const linkedAsset = act.linkedAssetId
                    ? snapshot.assets.find((a) => a.id === act.linkedAssetId)
                    : undefined;
                  return (
                    <div
                      key={act.id}
                      onMouseEnter={() => setHoveredActivityId(act.id)}
                      onMouseLeave={() => setHoveredActivityId(null)}
                      className="py-3 first:pt-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectRecord({
                              table: act.kind === 'incident' ? 'incidents' : 'changes',
                              id: act.id,
                            })
                          }
                          className="font-mono font-medium text-blue-700 hover:underline dark:text-blue-400"
                        >
                          {act.id}
                        </button>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {act.status}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectRecord({
                            table: act.kind === 'incident' ? 'incidents' : 'changes',
                            id: act.id,
                          })
                        }
                        className="mt-1 block text-left text-xs font-medium text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        {act.title}
                      </button>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        {linkedAsset ? (
                          <button
                            type="button"
                            onClick={() => setSelectedAssetId(linkedAsset.id)}
                            className="font-mono text-slate-700 hover:text-blue-700 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                          >
                            {linkedAsset.assetTag}
                          </button>
                        ) : (
                          <span>Unlinked</span>
                        )}
                        <span className="font-mono tabular-nums">{act.urgencyLabel}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
