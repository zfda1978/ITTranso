import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BaseSnapshot, IncidentCategory } from '../types/itsm';
import { formatSlaRemaining, getPriorityToneClass } from '../utils/itsmFormat';
import type { SelectedRecord } from './GridView';
import { TeamAvatar } from './TeamAvatar';

interface AnalyticsViewProps {
  snapshot: BaseSnapshot;
  onSelectRecord: (record: SelectedRecord) => void;
  onJumpToTable: (table: 'incidents' | 'assets' | 'changes') => void;
}

const CATEGORIES: IncidentCategory[] = [
  'Network',
  'Identity & SSO',
  'Endpoint Hardware',
  'Cloud Infrastructure',
  'Access & Licensing',
];

export function AnalyticsView({
  snapshot,
  onSelectRecord,
  onJumpToTable,
}: AnalyticsViewProps) {
  const stats = useMemo(() => {
    const openIncidents = snapshot.incidents.filter((i) => i.status !== 'Resolved');
    const p1Open = openIncidents.filter((i) => i.priority === 'P1 Critical').length;
    const breachedOrMetTotal = snapshot.incidents.length || 1;
    const breached = snapshot.incidents.filter(
      (i) => i.status !== 'Resolved' && i.slaRemainingMinutes < 0,
    );
    const slaCompliance = Math.round(
      ((breachedOrMetTotal - breached.length) / breachedOrMetTotal) * 100,
    );

    const totalAssetValue = snapshot.assets.reduce((acc, a) => acc + a.costValue, 0);
    const maintenanceAssets = snapshot.assets.filter((a) => a.status === 'Maintenance').length;

    const pendingChanges = snapshot.changes.filter(
      (c) => c.status === 'CAB Review' || c.status === 'Scheduled',
    ).length;

    const atRisk = openIncidents
      .filter((i) => i.slaRemainingMinutes < 180)
      .sort((a, b) => a.slaRemainingMinutes - b.slaRemainingMinutes);

    const categoryCounts = CATEGORIES.map((category) => ({
      category,
      count: snapshot.incidents.filter((i) => i.category === category).length,
      open: openIncidents.filter((i) => i.category === category).length,
    }));
    const maxCat = Math.max(1, ...categoryCounts.map((c) => c.count));

    const workload = snapshot.team.map((member) => {
      const assigned = openIncidents.filter((i) => i.assigneeId === member.id);
      const urgent = assigned.filter(
        (i) => i.priority === 'P1 Critical' || i.priority === 'P2 High',
      ).length;
      return {
        member,
        openCount: assigned.length,
        urgentCount: urgent,
      };
    });

    const assetStatusCounts = [
      { label: 'Active', count: snapshot.assets.filter((a) => a.status === 'Active').length },
      {
        label: 'Maintenance',
        count: snapshot.assets.filter((a) => a.status === 'Maintenance').length,
      },
      { label: 'In Stock', count: snapshot.assets.filter((a) => a.status === 'In Stock').length },
      {
        label: 'Decommissioned',
        count: snapshot.assets.filter((a) => a.status === 'Decommissioned').length,
      },
    ];

    return {
      openCount: openIncidents.length,
      p1Open,
      slaCompliance,
      breachedCount: breached.length,
      totalAssetValue,
      maintenanceAssets,
      pendingChanges,
      atRisk,
      categoryCounts,
      maxCat,
      workload,
      assetStatusCounts,
    };
  }, [snapshot]);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* 4-Column KPI Strip */}
        <section
          aria-label="Service desk summary metrics"
          className="grid grid-cols-1 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="border-b border-slate-200 p-5 sm:border-r lg:border-b-0 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Open Incidents
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {stats.openCount}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {stats.p1Open} critical P1 active
            </div>
          </div>

          <div className="border-b border-slate-200 p-5 lg:border-r lg:border-b-0 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              SLA Compliance
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {stats.slaCompliance}%
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {stats.breachedCount === 0
                ? 'Zero breached tickets'
                : `${stats.breachedCount} ticket overdue`}
            </div>
          </div>

          <div className="border-b border-slate-200 p-5 sm:border-r sm:border-b-0 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              CMDB Asset Value
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              ${stats.totalAssetValue.toLocaleString('en-US')}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {snapshot.assets.length} items · {stats.maintenanceAssets} in maintenance
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Change Pipeline
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {stats.pendingChanges}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              CAB review & scheduled windows
            </div>
          </div>
        </section>

        {/* Two-Column Operational Breakdown */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* SLA At-Risk Queue */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  SLA Watchlist
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Open tickets within 3 hours of target resolution
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToTable('incidents')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                <span>All Tickets</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {stats.atRisk.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  All open tickets are comfortably within SLA thresholds.
                </p>
              ) : (
                stats.atRisk.map((inc) => {
                  const sla = formatSlaRemaining(inc.slaRemainingMinutes, inc.status);
                  return (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => onSelectRecord({ table: 'incidents', id: inc.id })}
                      className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {inc.id}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className={getPriorityToneClass(inc.priority)}>{inc.priority}</span>
                        </div>
                        <div className="mt-1 truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                          {inc.title}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 font-mono text-xs tabular-nums ${
                          sla.tone === 'critical'
                            ? 'font-semibold text-red-700 dark:text-red-400'
                            : 'font-medium text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {sla.label}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Incidents by Category */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Volume by Service Category
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Total logged records vs. currently active queue
              </p>
            </div>

            <div className="mt-4 space-y-3.5">
              {stats.categoryCounts.map((row) => {
                const widthPct = Math.round((row.count / stats.maxCat) * 100);
                return (
                  <div key={row.category}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {row.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {row.open} open / {row.count} total
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full bg-blue-700 transition-all dark:bg-blue-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Engineer Workload */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Responder Workload
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Active ticket assignments across IT Operations engineers
              </p>
            </div>

            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {stats.workload.map(({ member, openCount, urgentCount }) => (
                <div key={member.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <TeamAvatar member={member} size="md" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {member.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {member.role} · {member.team}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs tabular-nums">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {openCount} active
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {urgentCount} P1/P2
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CMDB Health */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  CMDB Fleet Lifecycle
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Hardware, infrastructure, and SaaS asset states
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToTable('assets')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                <span>Open CMDB</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              {stats.assetStatusCounts.map((item) => (
                <div
                  key={item.label}
                  className="rounded-md border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {item.count}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
