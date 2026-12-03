/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { AssetTopologyView } from './components/AssetTopologyView';
import { CreateModal } from './components/CreateModal';
import { DetailDrawer } from './components/DetailDrawer';
import { GridView, type SelectedRecord } from './components/GridView';
import { KanbanView } from './components/KanbanView';
import { PortalView } from './components/PortalView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import type {
  AutomationExecutionSummary,
  BaseSnapshot,
  TableId,
  ViewMode,
} from './types/itsm';
import { exportRowsToCsv } from './utils/itsmFormat';

const EMPTY_SNAPSHOT: BaseSnapshot = {
  baseName: 'IT Operations Base',
  team: [],
  incidents: [],
  assets: [],
  changes: [],
  automations: [],
};

export default function App() {
  const [snapshot, setSnapshot] = useState<BaseSnapshot>(EMPTY_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTable, setActiveTable] = useState<TableId>('incidents');
  const [activeView, setActiveView] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRecord, setSelectedRecord] = useState<SelectedRecord | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [prefilledAssetId, setPrefilledAssetId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('seatable_itsm_theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('seatable_itsm_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((current) => (current === msg ? null : current));
    }, 4000);
  }, []);

  const loadBase = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/itsm/base');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BaseSnapshot;
      setSnapshot(data);
    } catch {
      setErrorMsg('Unable to load the SeaTable ITSM base. Check the backend server and retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBase();
  }, [loadBase]);

  const handleSelectTable = (table: TableId) => {
    setActiveTable(table);
    setStatusFilter('All');
    setSearchQuery('');
    if ((table === 'assets' || table === 'automations') && activeView === 'kanban') {
      setActiveView('grid');
    }
  };

  const handleUpdateIncident = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/itsm/incidents/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
    }
  };

  const handleDeleteIncident = async (id: string) => {
    const res = await fetch(`/api/itsm/incidents/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
      setSelectedRecord(null);
      showNotice(`Removed ticket ${id}`);
    }
  };

  const handleCreateIncident = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/itsm/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        incident: { id: string };
        automation: AutomationExecutionSummary;
        snapshot: BaseSnapshot;
      };
      setSnapshot(data.snapshot);
      const autoMsg =
        data.automation.messages.length > 0
          ? ` (${data.automation.messages[0]})`
          : '';
      showNotice(`Created ticket ${data.incident.id}${autoMsg}`);
      return { id: data.incident.id, automation: data.automation };
    }
    throw new Error('Failed to create incident');
  };

  const handleUpdateAsset = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/itsm/assets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    const res = await fetch(`/api/itsm/assets/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
      setSelectedRecord(null);
      showNotice(`Removed asset ${id}`);
    }
  };

  const handleCreateAsset = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/itsm/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { asset: { assetTag: string }; snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
      showNotice(`Registered asset ${data.asset.assetTag}`);
    }
  };

  const handleUpdateChange = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/itsm/changes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
    }
  };

  const handleDeleteChange = async (id: string) => {
    const res = await fetch(`/api/itsm/changes/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
      setSelectedRecord(null);
      showNotice(`Removed change request ${id}`);
    }
  };

  const handleCreateChange = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/itsm/changes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { change: { id: string }; snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
      showNotice(`Created change request ${data.change.id}`);
    }
  };

  const handleCreateAutomation = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/itsm/automations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { rule: { id: string }; snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
      showNotice(`Created automation rule ${data.rule.id}`);
    }
  };

  const handleToggleAutomation = async (id: string, enabled: boolean) => {
    const res = await fetch(`/api/itsm/automations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    });
    if (res.ok) {
      const data = (await res.json()) as { snapshot: BaseSnapshot };
      setSnapshot(data.snapshot);
    }
  };

  const handleRunAutomations = async () => {
    const res = await fetch('/api/itsm/automations/run', { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as {
        summary: AutomationExecutionSummary;
        snapshot: BaseSnapshot;
      };
      setSnapshot(data.snapshot);
      if (data.summary.updatedIncidentIds.length > 0) {
        showNotice(
          `Updated ${data.summary.updatedIncidentIds.length} record(s): ${data.summary.messages.join(' · ')}`,
        );
      } else {
        showNotice('Evaluated active rules: all matching tickets are already up to date.');
      }
    }
  };

  const handleResetBase = async () => {
    const res = await fetch('/api/itsm/reset', { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as BaseSnapshot;
      setSnapshot(data);
      setSelectedRecord(null);
      showNotice('Restored sample SeaTable IT Operations base.');
    }
  };

  const handleExportCsv = () => {
    if (activeTable === 'incidents') {
      exportRowsToCsv(
        'seatable-incidents.csv',
        ['ID', 'Title', 'Type', 'Status', 'Priority', 'Category', 'Requester', 'SLA Target (h)'],
        snapshot.incidents.map((i) => [
          i.id,
          i.title,
          i.type,
          i.status,
          i.priority,
          i.category,
          i.requesterName,
          i.slaTargetHours,
        ]),
      );
    } else if (activeTable === 'assets') {
      exportRowsToCsv(
        'seatable-assets-cmdb.csv',
        ['ID', 'Asset Tag', 'Name', 'Type', 'Status', 'Owner', 'Location', 'Value'],
        snapshot.assets.map((a) => [
          a.id,
          a.assetTag,
          a.name,
          a.assetType,
          a.status,
          a.ownerName,
          a.location,
          a.costValue,
        ]),
      );
    } else if (activeTable === 'changes') {
      exportRowsToCsv(
        'seatable-changes.csv',
        ['ID', 'Title', 'Stage', 'Risk', 'Window Start'],
        snapshot.changes.map((c) => [c.id, c.title, c.status, c.risk, c.windowStart]),
      );
    } else {
      exportRowsToCsv(
        'seatable-automations.csv',
        ['ID', 'Name', 'Trigger', 'Action', 'Enabled', 'Runs'],
        snapshot.automations.map((r) => [
          r.id,
          r.name,
          r.triggerDescription,
          r.actionDescription,
          r.enabled ? 'Yes' : 'No',
          r.runCount,
        ]),
      );
    }
    showNotice(`Exported ${activeTable} table to CSV.`);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        snapshot={snapshot}
        activeTable={activeTable}
        activeView={activeView}
        darkMode={darkMode}
        mobileOpen={mobileNavOpen}
        onSelectTable={handleSelectTable}
        onSelectView={(v) => {
          setActiveView(v);
          if (v === 'kanban' && activeTable !== 'incidents' && activeTable !== 'changes') {
            setActiveTable('incidents');
          }
          if (v === 'topology') {
            setActiveTable('assets');
          }
        }}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onResetBase={() => void handleResetBase()}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          activeTable={activeTable}
          activeView={activeView}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onExportCsv={handleExportCsv}
          onOpenCreateModal={() => {
            setPrefilledAssetId(null);
            setCreateModalOpen(true);
          }}
        />

        {notice && (
          <div
            role="status"
            className="flex items-center justify-between border-b border-blue-200 bg-blue-50 px-6 py-2 text-xs font-medium text-blue-900 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-200"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-blue-700 hover:underline dark:text-blue-300"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMsg ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <p className="text-sm font-medium text-red-700 dark:text-red-400">{errorMsg}</p>
            <button
              type="button"
              onClick={() => void loadBase()}
              className="mt-4 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              Retry Connection
            </button>
          </div>
        ) : activeView === 'topology' ? (
          <AssetTopologyView
            snapshot={snapshot}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSwitchView={(v) => {
              setActiveView(v);
              if (v === 'grid') setActiveTable('assets');
            }}
            onSelectRecord={(rec) => setSelectedRecord(rec)}
            onUpdateAsset={handleUpdateAsset}
            onLogIncidentForAsset={(assetId) => {
              setPrefilledAssetId(assetId);
              setCreateModalOpen(true);
            }}
          />
        ) : activeView === 'analytics' ? (
          <AnalyticsView
            snapshot={snapshot}
            onSelectRecord={(rec) => setSelectedRecord(rec)}
            onJumpToTable={(table) => {
              setActiveTable(table);
              setActiveView('grid');
            }}
          />
        ) : activeView === 'portal' ? (
          <PortalView
            snapshot={snapshot}
            onSubmitTicket={handleCreateIncident}
            onOpenTicket={(id) => {
              setActiveTable('incidents');
              setActiveView('grid');
              setSelectedRecord({ table: 'incidents', id });
            }}
          />
        ) : activeView === 'kanban' ? (
          <KanbanView
            snapshot={snapshot}
            activeTable={activeTable}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSwitchView={setActiveView}
            onSelectRecord={(rec) => setSelectedRecord(rec)}
            onUpdateIncident={handleUpdateIncident}
            onUpdateChange={handleUpdateChange}
          />
        ) : (
          <GridView
            snapshot={snapshot}
            activeTable={activeTable}
            activeView={activeView}
            loading={loading}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onSearchChange={setSearchQuery}
            onStatusFilterChange={setStatusFilter}
            onSwitchView={setActiveView}
            onSelectRecord={(rec) => setSelectedRecord(rec)}
            onUpdateIncident={handleUpdateIncident}
            onUpdateAsset={handleUpdateAsset}
            onUpdateChange={handleUpdateChange}
            onToggleAutomation={handleToggleAutomation}
            onRunAutomations={handleRunAutomations}
            onOpenCreateModal={() => {
              setPrefilledAssetId(null);
              setCreateModalOpen(true);
            }}
          />
        )}
      </div>

      <DetailDrawer
        snapshot={snapshot}
        selected={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onSelectRecord={(rec) => setSelectedRecord(rec)}
        onUpdateIncident={handleUpdateIncident}
        onDeleteIncident={handleDeleteIncident}
        onUpdateAsset={handleUpdateAsset}
        onDeleteAsset={handleDeleteAsset}
        onUpdateChange={handleUpdateChange}
        onDeleteChange={handleDeleteChange}
        onLogIncidentForAsset={(assetId) => {
          setSelectedRecord(null);
          setPrefilledAssetId(assetId);
          setCreateModalOpen(true);
        }}
      />

      <CreateModal
        open={createModalOpen}
        table={
          activeView === 'portal' || activeView === 'analytics'
            ? 'incidents'
            : activeView === 'topology'
              ? 'assets'
              : activeTable
        }
        prefilledAssetId={prefilledAssetId}
        snapshot={snapshot}
        onClose={() => {
          setCreateModalOpen(false);
          setPrefilledAssetId(null);
        }}
        onCreateIncident={async (payload) => {
          await handleCreateIncident(payload);
        }}
        onCreateAsset={handleCreateAsset}
        onCreateChange={handleCreateChange}
        onCreateAutomation={handleCreateAutomation}
      />
    </div>
  );
}
