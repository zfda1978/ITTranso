import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  AssetType,
  AutomationActionType,
  AutomationConditionField,
  BaseSnapshot,
  ChangeRisk,
  IncidentCategory,
  IncidentPriority,
  IncidentType,
  TableId,
} from '../types/itsm';

interface CreateModalProps {
  open: boolean;
  table: TableId;
  prefilledAssetId?: string | null;
  snapshot: BaseSnapshot;
  onClose: () => void;
  onCreateIncident: (payload: Record<string, unknown>) => Promise<void>;
  onCreateAsset: (payload: Record<string, unknown>) => Promise<void>;
  onCreateChange: (payload: Record<string, unknown>) => Promise<void>;
  onCreateAutomation: (payload: Record<string, unknown>) => Promise<void>;
}

export function CreateModal({
  open,
  table,
  prefilledAssetId,
  snapshot,
  onClose,
  onCreateIncident,
  onCreateAsset,
  onCreateChange,
  onCreateAutomation,
}: CreateModalProps) {
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Incident fields
  const [incType, setIncType] = useState<IncidentType>('Incident');
  const [incPriority, setIncPriority] = useState<IncidentPriority>('P2 High');
  const [incCategory, setIncCategory] = useState<IncidentCategory>('Network');
  const [incRequester, setIncRequester] = useState('Jordan Vance');
  const [incAssetId, setIncAssetId] = useState(prefilledAssetId ?? '');
  const [incDesc, setIncDesc] = useState('');

  // Asset fields
  const [assetTag, setAssetTag] = useState('');
  const [assetType, setAssetType] = useState<AssetType>('Laptop');
  const [assetOwner, setAssetOwner] = useState('');
  const [assetLocation, setAssetLocation] = useState('Berlin Hub');
  const [assetCost, setAssetCost] = useState('2400');

  // Change fields
  const [chgRisk, setChgRisk] = useState<ChangeRisk>('Medium');
  const [chgAssetId, setChgAssetId] = useState('');
  const [chgRollback, setChgRollback] = useState('');

  // Automation fields
  const [condField, setCondField] = useState<AutomationConditionField>('category');
  const [condValue, setCondValue] = useState('Network');
  const [actionType, setActionType] = useState<AutomationActionType>('assign');
  const [actionTarget, setActionTarget] = useState(snapshot.team[0]?.id ?? 'USR-01');

  useEffect(() => {
    if (open) {
      setTitle('');
      setIncDesc('');
      setIncAssetId(prefilledAssetId ?? '');
      setAssetTag('');
      setAssetOwner('');
      setChgRollback('');
    }
  }, [open, prefilledAssetId, table]);

  if (!open) return null;

  const targetTable: TableId = prefilledAssetId ? 'incidents' : table;

  const modalTitle =
    targetTable === 'assets'
      ? 'Register CMDB Asset'
      : targetTable === 'changes'
        ? 'Create Change Request'
        : targetTable === 'automations'
          ? 'Create Automation Rule'
          : 'Log New Ticket';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      if (targetTable === 'incidents') {
        await onCreateIncident({
          title: title.trim(),
          type: incType,
          priority: incPriority,
          category: incCategory,
          requesterName: incRequester.trim() || 'Jordan Vance',
          linkedAssetId: incAssetId || null,
          description: incDesc.trim(),
        });
      } else if (targetTable === 'assets') {
        await onCreateAsset({
          name: title.trim(),
          assetTag: assetTag.trim() || undefined,
          assetType,
          ownerName: assetOwner.trim() || 'IT Operations',
          location: assetLocation.trim() || 'Berlin Hub',
          costValue: Number(assetCost) || 1500,
          custodianId: snapshot.team[0]?.id ?? null,
        });
      } else if (targetTable === 'changes') {
        await onCreateChange({
          title: title.trim(),
          risk: chgRisk,
          linkedAssetId: chgAssetId || null,
          ownerId: snapshot.team[0]?.id ?? 'USR-01',
          rollbackPlan: chgRollback.trim() || undefined,
        });
      } else {
        const targetMember = snapshot.team.find((m) => m.id === actionTarget);
        await onCreateAutomation({
          name: title.trim(),
          conditionField: condField,
          conditionValue: condValue,
          actionType,
          actionTargetId: actionType === 'assign' ? actionTarget : null,
          triggerDescription: `When Incidents.${condField} matches "${condValue}"`,
          actionDescription:
            actionType === 'assign'
              ? `Assign ticket to ${targetMember?.name ?? actionTarget}`
              : actionType === 'set_in_progress'
                ? 'Transition ticket to In Progress'
                : 'Escalate ticket to P1 Critical',
          enabled: true,
        });
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={modalTitle}
        className="relative z-10 w-full max-w-lg rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {targetTable === 'assets'
                ? 'Asset / Configuration Item Name *'
                : targetTable === 'automations'
                  ? 'Rule Name *'
                  : 'Title / Summary *'}
            </label>
            <input
              required
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                targetTable === 'assets'
                  ? 'e.g. Cisco Meraki MR46 Access Point'
                  : targetTable === 'changes'
                    ? 'e.g. Rotate wildcard TLS certificate on EU ingress'
                    : targetTable === 'automations'
                      ? 'e.g. Auto-route Network P1s to Elena'
                      : 'e.g. VPN split-tunnel dropping DNS lookups in London HQ'
              }
              className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {targetTable === 'incidents' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Type
                  </span>
                  <select
                    value={incType}
                    onChange={(e) => setIncType(e.target.value as IncidentType)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Incident">Incident</option>
                    <option value="Service Request">Service Request</option>
                    <option value="Security Alert">Security Alert</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Priority
                  </span>
                  <select
                    value={incPriority}
                    onChange={(e) => setIncPriority(e.target.value as IncidentPriority)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="P1 Critical">P1 Critical</option>
                    <option value="P2 High">P2 High</option>
                    <option value="P3 Medium">P3 Medium</option>
                    <option value="P4 Low">P4 Low</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Category
                  </span>
                  <select
                    value={incCategory}
                    onChange={(e) => setIncCategory(e.target.value as IncidentCategory)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Network">Network</option>
                    <option value="Identity & SSO">Identity & SSO</option>
                    <option value="Endpoint Hardware">Endpoint Hardware</option>
                    <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    <option value="Access & Licensing">Access & Licensing</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Requester
                  </span>
                  <input
                    type="text"
                    value={incRequester}
                    onChange={(e) => setIncRequester(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Linked CMDB Asset
                  </span>
                  <select
                    value={incAssetId}
                    onChange={(e) => setIncAssetId(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">None</option>
                    {snapshot.assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.assetTag} — {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Description
                </span>
                <textarea
                  rows={3}
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </label>
            </>
          )}

          {targetTable === 'assets' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Asset Tag
                  </span>
                  <input
                    type="text"
                    value={assetTag}
                    onChange={(e) => setAssetTag(e.target.value)}
                    placeholder="BER-AP-0102"
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Type
                  </span>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value as AssetType)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Laptop">Laptop</option>
                    <option value="Server">Server</option>
                    <option value="Network Switch">Network Switch</option>
                    <option value="SaaS License">SaaS License</option>
                    <option value="Security Appliance">Security Appliance</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Owner
                  </span>
                  <input
                    type="text"
                    value={assetOwner}
                    onChange={(e) => setAssetOwner(e.target.value)}
                    placeholder="Infrastructure"
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Location
                  </span>
                  <input
                    type="text"
                    value={assetLocation}
                    onChange={(e) => setAssetLocation(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Value (USD)
                  </span>
                  <input
                    type="number"
                    value={assetCost}
                    onChange={(e) => setAssetCost(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
              </div>
            </>
          )}

          {targetTable === 'changes' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Risk Level
                  </span>
                  <select
                    value={chgRisk}
                    onChange={(e) => setChgRisk(e.target.value as ChangeRisk)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target Asset
                  </span>
                  <select
                    value={chgAssetId}
                    onChange={(e) => setChgAssetId(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">None</option>
                    {snapshot.assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.assetTag} — {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Rollback Plan
                </span>
                <textarea
                  rows={3}
                  value={chgRollback}
                  onChange={(e) => setChgRollback(e.target.value)}
                  placeholder="Describe step-by-step recovery if change fails..."
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </label>
            </>
          )}

          {targetTable === 'automations' && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Condition Field
                </span>
                <select
                  value={condField}
                  onChange={(e) => setCondField(e.target.value as AutomationConditionField)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="category">Category</option>
                  <option value="type">Ticket Type</option>
                  <option value="priority">Priority</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Condition Value
                </span>
                <input
                  type="text"
                  value={condValue}
                  onChange={(e) => setCondValue(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Action
                </span>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as AutomationActionType)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="assign">Assign Responder</option>
                  <option value="set_in_progress">Move to In Progress</option>
                  <option value="escalate_priority">Escalate to P1</option>
                </select>
              </label>

              {actionType === 'assign' && (
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target Responder
                  </span>
                  <select
                    value={actionTarget}
                    onChange={(e) => setActionTarget(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {snapshot.team.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {submitting ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
