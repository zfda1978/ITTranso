export type TableId = 'incidents' | 'assets' | 'changes' | 'automations';

export type ViewMode = 'grid' | 'kanban' | 'topology' | 'analytics' | 'portal';

export type IncidentType = 'Incident' | 'Service Request' | 'Security Alert';
export type IncidentStatus = 'Open' | 'In Progress' | 'Waiting on User' | 'Resolved';
export type IncidentPriority = 'P1 Critical' | 'P2 High' | 'P3 Medium' | 'P4 Low';
export type IncidentCategory =
  | 'Network'
  | 'Identity & SSO'
  | 'Endpoint Hardware'
  | 'Cloud Infrastructure'
  | 'Access & Licensing';

export interface WorkNote {
  id: string;
  author: string;
  timestamp: string;
  text: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  team: string;
  email: string;
  avatarUrl: string;
}

export interface Incident {
  id: string;
  title: string;
  type: IncidentType;
  status: IncidentStatus;
  priority: IncidentPriority;
  category: IncidentCategory;
  requesterName: string;
  requesterDept: string;
  assigneeId: string | null;
  linkedAssetId: string | null;
  slaTargetHours: number;
  slaRemainingMinutes: number;
  createdAt: string;
  updatedAt: string;
  description: string;
  workNotes: WorkNote[];
}

export type AssetType =
  | 'Laptop'
  | 'Server'
  | 'Network Switch'
  | 'SaaS License'
  | 'Security Appliance';
export type AssetStatus = 'Active' | 'Maintenance' | 'In Stock' | 'Decommissioned';

export interface ITAsset {
  id: string;
  assetTag: string;
  name: string;
  assetType: AssetType;
  status: AssetStatus;
  ownerName: string;
  department: string;
  location: string;
  serialOrHost: string;
  warrantyExpiry: string;
  costValue: number;
  custodianId: string | null;
}

export type ChangeStatus = 'Draft' | 'CAB Review' | 'Scheduled' | 'Completed';
export type ChangeRisk = 'High' | 'Medium' | 'Low';

export interface ChangeRequest {
  id: string;
  title: string;
  status: ChangeStatus;
  risk: ChangeRisk;
  windowStart: string;
  linkedAssetId: string | null;
  ownerId: string | null;
  rollbackPlan: string;
  approvers: string[];
}

export type AutomationConditionField = 'priority' | 'category' | 'type' | 'slaBelow90';
export type AutomationActionType = 'assign' | 'escalate_priority' | 'set_in_progress';

export interface AutomationRule {
  id: string;
  name: string;
  triggerDescription: string;
  actionDescription: string;
  conditionField: AutomationConditionField;
  conditionValue: string;
  actionType: AutomationActionType;
  actionTargetId: string | null;
  enabled: boolean;
  runCount: number;
  lastTriggered: string | null;
}

export interface BaseSnapshot {
  baseName: string;
  team: TeamMember[];
  incidents: Incident[];
  assets: ITAsset[];
  changes: ChangeRequest[];
  automations: AutomationRule[];
}

export interface AutomationExecutionSummary {
  executedRules: number;
  updatedIncidentIds: string[];
  messages: string[];
}
