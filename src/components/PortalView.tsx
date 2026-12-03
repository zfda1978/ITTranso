import { useState, type FormEvent } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import type {
  AutomationExecutionSummary,
  BaseSnapshot,
  IncidentCategory,
  IncidentPriority,
  IncidentType,
} from '../types/itsm';

interface PortalViewProps {
  snapshot: BaseSnapshot;
  onSubmitTicket: (payload: {
    title: string;
    type: IncidentType;
    priority: IncidentPriority;
    category: IncidentCategory;
    requesterName: string;
    requesterDept: string;
    linkedAssetId: string | null;
    description: string;
  }) => Promise<{ id: string; automation: AutomationExecutionSummary }>;
  onOpenTicket: (id: string) => void;
}

export function PortalView({ snapshot, onSubmitTicket, onOpenTicket }: PortalViewProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<IncidentType>('Incident');
  const [priority, setPriority] = useState<IncidentPriority>('P3 Medium');
  const [category, setCategory] = useState<IncidentCategory>('Endpoint Hardware');
  const [requesterName, setRequesterName] = useState('');
  const [requesterDept, setRequesterDept] = useState('Operations');
  const [linkedAssetId, setLinkedAssetId] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    automation: AutomationExecutionSummary;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await onSubmitTicket({
        title: title.trim(),
        type,
        priority,
        category,
        requesterName: requesterName.trim() || 'Alex Mercer',
        requesterDept: requesterDept.trim() || 'Operations',
        linkedAssetId: linkedAssetId || null,
        description: description.trim(),
      });
      setSubmittedResult(res);
      setTitle('');
      setDescription('');
      setLinkedAssetId('');
    } finally {
      setSubmitting(false);
    }
  };

  const activeRules = snapshot.automations.filter((r) => r.enabled);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-3">
        {/* SeaTable Web Form */}
        <section className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              IT Service Intake Form
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Submissions insert directly into the Incidents & Tickets table, link to CMDB assets,
              and evaluate active SeaTable triage rules.
            </p>
          </div>

          {submittedResult && (
            <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  <div>
                    <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                      Ticket {submittedResult.id} logged in SeaTable Base
                    </div>
                    {submittedResult.automation.messages.length > 0 && (
                      <div className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                        Automation applied: {submittedResult.automation.messages.join(' · ')}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTicket(submittedResult.id)}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
                >
                  <span>Inspect</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="portal-title"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Summary *
              </label>
              <input
                id="portal-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Request replacement charger for LON-MBP-0412"
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Request Type
                </span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as IncidentType)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="Incident">Incident</option>
                  <option value="Service Request">Service Request</option>
                  <option value="Security Alert">Security Alert</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="Endpoint Hardware">Endpoint Hardware</option>
                  <option value="Identity & SSO">Identity & SSO</option>
                  <option value="Network">Network</option>
                  <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                  <option value="Access & Licensing">Access & Licensing</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Urgency / Priority
                </span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as IncidentPriority)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="P1 Critical">P1 Critical (4h SLA)</option>
                  <option value="P2 High">P2 High (8h SLA)</option>
                  <option value="P3 Medium">P3 Medium (24h SLA)</option>
                  <option value="P4 Low">P4 Low (48h SLA)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Requester Name
                </span>
                <input
                  type="text"
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Department
                </span>
                <input
                  type="text"
                  value={requesterDept}
                  onChange={(e) => setRequesterDept(e.target.value)}
                  placeholder="Finance, Engineering, Legal..."
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="portal-asset"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Affected IT Asset (CMDB Link)
              </label>
              <select
                id="portal-asset"
                value={linkedAssetId}
                onChange={(e) => setLinkedAssetId(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">None / Not asset-specific</option>
                {snapshot.assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.assetTag} — {asset.name} ({asset.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="portal-desc"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Details & Reproduction Steps
              </label>
              <textarea
                id="portal-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include error messages, location, or urgency details..."
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting || !title.trim()}
                className="rounded-md bg-blue-700 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {submitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </div>
          </form>
        </section>

        {/* Active Routing Rules Reference */}
        <aside className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Active Triage Automations
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Enabled SeaTable rules run immediately when new rows enter the Incidents table.
          </p>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {activeRules.length === 0 ? (
              <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                No automation rules are currently enabled.
              </p>
            ) : (
              activeRules.map((rule) => (
                <div key={rule.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {rule.name}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {rule.actionDescription}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
