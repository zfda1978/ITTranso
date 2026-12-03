import fs from 'fs';
import path from 'path';
import type {
  AutomationExecutionSummary,
  AutomationRule,
  BaseSnapshot,
  ChangeRequest,
  ITAsset,
  Incident,
} from '../src/types/itsm.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'seatable-itsm.json');

function createSeedSnapshot(): BaseSnapshot {
  return {
    baseName: 'IT Operations Base',
    team: [
      {
        id: 'USR-01',
        name: 'Elena Rostova',
        role: 'Systems Architect',
        team: 'Infrastructure',
        email: 'elena.rostova@corp-ops.io',
        avatarUrl: '/src/assets/images/avatar_elena_rostova_1796224103880.jpg',
      },
      {
        id: 'USR-02',
        name: 'Marcus Chen',
        role: 'Cloud Engineer',
        team: 'Identity & Cloud',
        email: 'marcus.chen@corp-ops.io',
        avatarUrl: '/src/assets/images/avatar_marcus_chen_1796224103270.jpg',
      },
      {
        id: 'USR-03',
        name: 'Priya Nair',
        role: 'Cybersecurity Lead',
        team: 'SecOps',
        email: 'priya.nair@corp-ops.io',
        avatarUrl: '/src/assets/images/avatar_priya_nair_1796224104717.jpg',
      },
      {
        id: 'USR-04',
        name: 'David Kovacs',
        role: 'Service Desk Manager',
        team: 'End-User Compute',
        email: 'david.kovacs@corp-ops.io',
        avatarUrl: '/src/assets/images/avatar_david_kovacs_1796224104510.jpg',
      },
    ],
    assets: [
      {
        id: 'AST-201',
        assetTag: 'BER-CORE-MX250',
        name: 'Cisco Meraki MX250 Security Gateway',
        assetType: 'Network Switch',
        status: 'Active',
        ownerName: 'Infrastructure Core',
        department: 'IT Infrastructure',
        location: 'Berlin Hub',
        serialOrHost: 'Q2QN-8841-MK02',
        warrantyExpiry: '2028-09-30',
        costValue: 8400,
        custodianId: 'USR-01',
      },
      {
        id: 'AST-202',
        assetTag: 'CLD-OKTA-ENT',
        name: 'Okta Workforce Identity Tenant',
        assetType: 'SaaS License',
        status: 'Active',
        ownerName: 'Identity Platform',
        department: 'Security & Cloud',
        location: 'EU-Central Cloud',
        serialOrHost: 'okta-eu1.corp-ops.io',
        warrantyExpiry: '2027-12-31',
        costValue: 4200,
        custodianId: 'USR-02',
      },
      {
        id: 'AST-203',
        assetTag: 'LON-MBP-0412',
        name: 'MacBook Pro 16" M4 Pro (48GB)',
        assetType: 'Laptop',
        status: 'Maintenance',
        ownerName: 'Hannah Lindqvist',
        department: 'Finance',
        location: 'London HQ',
        serialOrHost: 'C02X9482Q6L',
        warrantyExpiry: '2028-04-15',
        costValue: 3190,
        custodianId: 'USR-04',
      },
      {
        id: 'AST-204',
        assetTag: 'FRA-K8S-N04',
        name: 'Dell PowerEdge R760 Compute Node',
        assetType: 'Server',
        status: 'Active',
        ownerName: 'Platform Engineering',
        department: 'Engineering',
        location: 'Frankfurt DC1',
        serialOrHost: 'PE760-4410-FRA',
        warrantyExpiry: '2029-01-20',
        costValue: 14800,
        custodianId: 'USR-01',
      },
      {
        id: 'AST-205',
        assetTag: 'SEC-CS-EDR',
        name: 'CrowdStrike Falcon Enterprise EDR',
        assetType: 'Security Appliance',
        status: 'Active',
        ownerName: 'SecOps Team',
        department: 'Information Security',
        location: 'Global Fleet',
        serialOrHost: 'CS-FALCON-EU02',
        warrantyExpiry: '2027-06-30',
        costValue: 6900,
        custodianId: 'USR-03',
      },
      {
        id: 'AST-206',
        assetTag: 'BER-TPX-0891',
        name: 'Lenovo ThinkPad X1 Carbon Gen 12',
        assetType: 'Laptop',
        status: 'Active',
        ownerName: 'Tobias Weber',
        department: 'Legal',
        location: 'Berlin Hub',
        serialOrHost: 'PF49K2219X1',
        warrantyExpiry: '2027-03-10',
        costValue: 2290,
        custodianId: 'USR-04',
      },
      {
        id: 'AST-207',
        assetTag: 'LON-SW-C9300',
        name: 'Cisco Catalyst 9300 Floor Switch',
        assetType: 'Network Switch',
        status: 'Maintenance',
        ownerName: 'Workplace Network',
        department: 'IT Infrastructure',
        location: 'London HQ',
        serialOrHost: 'FCW2419L0B2',
        warrantyExpiry: '2027-11-18',
        costValue: 5600,
        custodianId: 'USR-01',
      },
      {
        id: 'AST-208',
        assetTag: 'STK-MBP-0904',
        name: 'MacBook Pro 14" M4 (Spare Pool)',
        assetType: 'Laptop',
        status: 'In Stock',
        ownerName: 'IT Asset Stockroom',
        department: 'IT Operations',
        location: 'Berlin Hub',
        serialOrHost: 'C02Z1104M4P',
        warrantyExpiry: '2029-02-01',
        costValue: 2490,
        custodianId: 'USR-04',
      },
    ],
    incidents: [
      {
        id: 'INC-1042',
        title: 'BGP tunnel flap on Berlin Hub WAN uplink',
        type: 'Incident',
        status: 'In Progress',
        priority: 'P1 Critical',
        category: 'Network',
        requesterName: 'Lukas Meyer',
        requesterDept: 'Engineering',
        assigneeId: 'USR-01',
        linkedAssetId: 'AST-201',
        slaTargetHours: 4,
        slaRemainingMinutes: 54,
        createdAt: '2026-12-02T04:15:00.000Z',
        updatedAt: '2026-12-02T06:50:00.000Z',
        description:
          'Primary ISP BGP session in Berlin Hub dropped twice between 04:10 and 04:45 UTC. Failover link active with elevated 48ms latency to Frankfurt DC1.',
        workNotes: [
          {
            id: 'WN-1',
            author: 'Elena Rostova',
            timestamp: '2026-12-02T05:02:00.000Z',
            text: 'Forced traffic onto secondary fiber circuit. Opened carrier diagnostic ticket #DE-99412.',
          },
        ],
      },
      {
        id: 'INC-1041',
        title: 'SAML assertion expiry mismatch on Okta finance app',
        type: 'Incident',
        status: 'Open',
        priority: 'P2 High',
        category: 'Identity & SSO',
        requesterName: 'Hannah Lindqvist',
        requesterDept: 'Finance',
        assigneeId: 'USR-02',
        linkedAssetId: 'AST-202',
        slaTargetHours: 8,
        slaRemainingMinutes: 190,
        createdAt: '2026-12-02T02:55:00.000Z',
        updatedAt: '2026-12-02T05:30:00.000Z',
        description:
          'Six users in Finance receiving AADSTS50008 clock skew errors when authenticating to NetSuite via Okta SSO.',
        workNotes: [],
      },
      {
        id: 'INC-1040',
        title: 'Unrecognized PowerShell execution blocked on Legal endpoint',
        type: 'Security Alert',
        status: 'In Progress',
        priority: 'P1 Critical',
        category: 'Endpoint Hardware',
        requesterName: 'CrowdStrike Telemetry',
        requesterDept: 'Information Security',
        assigneeId: 'USR-03',
        linkedAssetId: 'AST-206',
        slaTargetHours: 4,
        slaRemainingMinutes: -22,
        createdAt: '2026-12-02T01:40:00.000Z',
        updatedAt: '2026-12-02T06:10:00.000Z',
        description:
          'EDR agent quarantined encoded script spawned from Outlook macro attachment on BER-TPX-0891. Host network-isolated pending forensic triage.',
        workNotes: [
          {
            id: 'WN-2',
            author: 'Priya Nair',
            timestamp: '2026-12-02T03:18:00.000Z',
            text: 'Host isolated in CrowdStrike console. Confirmed malicious payload neutralized before credential dump.',
          },
        ],
      },
      {
        id: 'INC-1039',
        title: 'Replace swollen battery & run Apple Diagnostics on LON-MBP-0412',
        type: 'Service Request',
        status: 'Waiting on User',
        priority: 'P3 Medium',
        category: 'Endpoint Hardware',
        requesterName: 'Hannah Lindqvist',
        requesterDept: 'Finance',
        assigneeId: 'USR-04',
        linkedAssetId: 'AST-203',
        slaTargetHours: 24,
        slaRemainingMinutes: 820,
        createdAt: '2026-12-01T14:20:00.000Z',
        updatedAt: '2026-12-02T04:00:00.000Z',
        description:
          'Loaner unit prepared in London IT Locker #4. Waiting for user to swap workstation for AppleCare top-case replacement.',
        workNotes: [],
      },
      {
        id: 'INC-1038',
        title: 'NVMe SMART wear alert on Frankfurt Kubernetes node 04',
        type: 'Incident',
        status: 'Open',
        priority: 'P2 High',
        category: 'Cloud Infrastructure',
        requesterName: 'Prometheus Alertmanager',
        requesterDept: 'Engineering',
        assigneeId: 'USR-01',
        linkedAssetId: 'AST-204',
        slaTargetHours: 8,
        slaRemainingMinutes: 105,
        createdAt: '2026-12-02T00:30:00.000Z',
        updatedAt: '2026-12-02T03:45:00.000Z',
        description:
          'Drive /dev/nvme1n1 reporting 91% media wear indicator on FRA-K8S-N04. Needs pod drain and hot-swap scheduling.',
        workNotes: [],
      },
      {
        id: 'INC-1037',
        title: 'Provision SeaTable Enterprise & SSO seat for new Head of Procurement',
        type: 'Service Request',
        status: 'Resolved',
        priority: 'P4 Low',
        category: 'Access & Licensing',
        requesterName: 'Claire Moreau',
        requesterDept: 'Operations',
        assigneeId: 'USR-02',
        linkedAssetId: 'AST-202',
        slaTargetHours: 48,
        slaRemainingMinutes: 1940,
        createdAt: '2026-11-30T11:10:00.000Z',
        updatedAt: '2026-12-01T09:15:00.000Z',
        description:
          'Added user to Okta group sg-seatable-editors and verified base permissions for Vendor Contracts.',
        workNotes: [
          {
            id: 'WN-3',
            author: 'Marcus Chen',
            timestamp: '2026-12-01T09:15:00.000Z',
            text: 'SSO provisioning verified by requester. Closing ticket.',
          },
        ],
      },
      {
        id: 'INC-1036',
        title: 'PoE budget overload on London Floor 3 Catalyst switch',
        type: 'Incident',
        status: 'In Progress',
        priority: 'P2 High',
        category: 'Network',
        requesterName: 'Facilities Ops',
        requesterDept: 'Workplace',
        assigneeId: 'USR-01',
        linkedAssetId: 'AST-207',
        slaTargetHours: 8,
        slaRemainingMinutes: 260,
        createdAt: '2026-12-01T17:00:00.000Z',
        updatedAt: '2026-12-02T05:10:00.000Z',
        description:
          'New conference room AV panels caused PoE+ draw to hit 96% capacity, shutting down ports Gi1/0/14-18.',
        workNotes: [],
      },
      {
        id: 'INC-1035',
        title: 'Revoke contractor VPN & CrowdStrike tokens post-offboarding',
        type: 'Security Alert',
        status: 'Resolved',
        priority: 'P2 High',
        category: 'Identity & SSO',
        requesterName: 'HRIS Webhook',
        requesterDept: 'People Ops',
        assigneeId: 'USR-03',
        linkedAssetId: 'AST-205',
        slaTargetHours: 8,
        slaRemainingMinutes: 390,
        createdAt: '2026-11-30T16:00:00.000Z',
        updatedAt: '2026-11-30T17:20:00.000Z',
        description:
          'Automated HRIS termination notice triggered immediate certificate revocation and laptop wipe check.',
        workNotes: [],
      },
      {
        id: 'INC-1034',
        title: 'Prepare MacBook Pro M4 workstation for incoming Staff Designer',
        type: 'Service Request',
        status: 'Open',
        priority: 'P3 Medium',
        category: 'Endpoint Hardware',
        requesterName: 'Sophie Laurent',
        requesterDept: 'Design',
        assigneeId: null,
        linkedAssetId: 'AST-208',
        slaTargetHours: 24,
        slaRemainingMinutes: 980,
        createdAt: '2026-12-01T15:40:00.000Z',
        updatedAt: '2026-12-01T15:40:00.000Z',
        description:
          'Enroll spare STK-MBP-0904 in Jamf MDM, preload Figma, Adobe CC, and CrowdStrike sensor prior to Dec 5 start date.',
        workNotes: [],
      },
      {
        id: 'INC-1033',
        title: 'Audit dormant GitHub & AWS SSO roles for Q4 SOC2 compliance',
        type: 'Service Request',
        status: 'Resolved',
        priority: 'P3 Medium',
        category: 'Access & Licensing',
        requesterName: 'Internal Audit',
        requesterDept: 'Compliance',
        assigneeId: 'USR-03',
        linkedAssetId: 'AST-202',
        slaTargetHours: 48,
        slaRemainingMinutes: 1400,
        createdAt: '2026-11-29T09:00:00.000Z',
        updatedAt: '2026-12-01T12:30:00.000Z',
        description:
          'Exported 90-day inactivity report from Okta and deprovisioned 14 unused elevated roles.',
        workNotes: [],
      },
    ],
    changes: [
      {
        id: 'CHG-301',
        title: 'Upgrade Meraki MX250 Firmware to MX 18.211.2',
        status: 'Scheduled',
        risk: 'High',
        windowStart: '2026-12-06T02:00:00.000Z',
        linkedAssetId: 'AST-201',
        ownerId: 'USR-01',
        rollbackPlan: 'Revert primary partition firmware via Meraki Cloud dashboard; retain warm standby failover.',
        approvers: ['Elena Rostova', 'Priya Nair'],
      },
      {
        id: 'CHG-302',
        title: 'Enforce WebAuthn hardware passkeys for Finance Okta group',
        status: 'CAB Review',
        risk: 'Medium',
        windowStart: '2026-12-08T18:00:00.000Z',
        linkedAssetId: 'AST-202',
        ownerId: 'USR-02',
        rollbackPlan: 'Toggle policy priority rule back to TOTP fallback within 2 minutes.',
        approvers: ['Priya Nair', 'David Kovacs'],
      },
      {
        id: 'CHG-303',
        title: 'Drain & replace NVMe bay 2 on Frankfurt K8s node 04',
        status: 'CAB Review',
        risk: 'Medium',
        windowStart: '2026-12-04T03:00:00.000Z',
        linkedAssetId: 'AST-204',
        ownerId: 'USR-01',
        rollbackPlan: 'Uncordon node and restore Ceph OSD replica pool if hardware replacement stalls.',
        approvers: ['Elena Rostova'],
      },
      {
        id: 'CHG-304',
        title: 'Deploy Catalyst 9300 external RPS power shelf in London HQ',
        status: 'Draft',
        risk: 'Low',
        windowStart: '2026-12-10T20:00:00.000Z',
        linkedAssetId: 'AST-207',
        ownerId: 'USR-01',
        rollbackPlan: 'Shift AV room patch cables back to auxiliary PoE injector strip.',
        approvers: [],
      },
      {
        id: 'CHG-305',
        title: 'Roll out CrowdStrike Falcon sensor 7.20 across macOS fleet',
        status: 'Completed',
        risk: 'Low',
        windowStart: '2026-11-28T10:00:00.000Z',
        linkedAssetId: 'AST-205',
        ownerId: 'USR-03',
        rollbackPlan: 'Pin Jamf update policy to sensor 7.18 N-1 ring.',
        approvers: ['Priya Nair', 'David Kovacs'],
      },
    ],
    automations: [
      {
        id: 'AUT-01',
        name: 'Route Security Alerts to SecOps Lead',
        triggerDescription: 'When Incidents.type = "Security Alert" and assignee is empty',
        actionDescription: 'Assign ticket to Priya Nair (SecOps)',
        conditionField: 'type',
        conditionValue: 'Security Alert',
        actionType: 'assign',
        actionTargetId: 'USR-03',
        enabled: true,
        runCount: 14,
        lastTriggered: '2026-12-02T01:40:00.000Z',
      },
      {
        id: 'AUT-02',
        name: 'Assign Unclaimed Endpoint Hardware Requests',
        triggerDescription: 'When Incidents.category = "Endpoint Hardware" and assignee is empty',
        actionDescription: 'Assign ticket to David Kovacs (Service Desk)',
        conditionField: 'category',
        conditionValue: 'Endpoint Hardware',
        actionType: 'assign',
        actionTargetId: 'USR-04',
        enabled: true,
        runCount: 28,
        lastTriggered: '2026-12-01T14:20:00.000Z',
      },
      {
        id: 'AUT-03',
        name: 'Move SLA-Critical Open Tickets to In Progress',
        triggerDescription: 'When Incidents.slaRemainingMinutes < 90 and status = "Open"',
        actionDescription: 'Transition status to In Progress & escalate priority',
        conditionField: 'slaBelow90',
        conditionValue: '90',
        actionType: 'set_in_progress',
        actionTargetId: null,
        enabled: true,
        runCount: 7,
        lastTriggered: '2026-12-02T04:15:00.000Z',
      },
      {
        id: 'AUT-04',
        name: 'Escalate Unassigned Identity & SSO Incidents',
        triggerDescription: 'When Incidents.category = "Identity & SSO" and assignee is empty',
        actionDescription: 'Assign ticket to Marcus Chen (Identity & Cloud)',
        conditionField: 'category',
        conditionValue: 'Identity & SSO',
        actionType: 'assign',
        actionTargetId: 'USR-02',
        enabled: false,
        runCount: 5,
        lastTriggered: '2026-11-30T11:10:00.000Z',
      },
    ],
  };
}

let cachedSnapshot: BaseSnapshot | null = null;

function ensureLoaded(): BaseSnapshot {
  if (cachedSnapshot) {
    return cachedSnapshot;
  }
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      cachedSnapshot = JSON.parse(raw) as BaseSnapshot;
      return cachedSnapshot;
    }
  } catch {
    // Fall back to fresh seed if file is missing or unreadable
  }
  cachedSnapshot = createSeedSnapshot();
  persistSnapshot(cachedSnapshot);
  return cachedSnapshot;
}

function persistSnapshot(snapshot: BaseSnapshot): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(snapshot, null, 2), 'utf-8');
  } catch {
    // Ignore disk persistence failures in read-only environments; memory store remains active
  }
}

export function getSnapshot(): BaseSnapshot {
  return ensureLoaded();
}

export function resetSnapshot(): BaseSnapshot {
  cachedSnapshot = createSeedSnapshot();
  persistSnapshot(cachedSnapshot);
  return cachedSnapshot;
}

export function evaluateAutomations(targetIncidentId?: string): AutomationExecutionSummary {
  const db = ensureLoaded();
  const now = new Date().toISOString();
  const updatedIds = new Set<string>();
  const messages: string[] = [];
  let executedRules = 0;

  for (const rule of db.automations) {
    if (!rule.enabled) continue;
    let ruleMatchedAny = false;

    for (const inc of db.incidents) {
      if (targetIncidentId && inc.id !== targetIncidentId) continue;
      if (inc.status === 'Resolved') continue;

      let matches = false;
      if (rule.conditionField === 'type') {
        matches = inc.type === rule.conditionValue && !inc.assigneeId;
      } else if (rule.conditionField === 'category') {
        matches = inc.category === rule.conditionValue && !inc.assigneeId;
      } else if (rule.conditionField === 'priority') {
        matches = inc.priority === rule.conditionValue && inc.status === 'Open';
      } else if (rule.conditionField === 'slaBelow90') {
        matches = inc.slaRemainingMinutes < 90 && inc.status === 'Open';
      }

      if (!matches) continue;

      if (rule.actionType === 'assign' && rule.actionTargetId) {
        inc.assigneeId = rule.actionTargetId;
        inc.updatedAt = now;
        const member = db.team.find((m) => m.id === rule.actionTargetId);
        inc.workNotes.unshift({
          id: `WN-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          author: 'SeaTable Automation',
          timestamp: now,
          text: `Rule "${rule.name}" assigned this record to ${member ? member.name : rule.actionTargetId}.`,
        });
        updatedIds.add(inc.id);
        ruleMatchedAny = true;
        messages.push(`${inc.id}: assigned to ${member ? member.name : rule.actionTargetId}`);
      } else if (rule.actionType === 'set_in_progress') {
        inc.status = 'In Progress';
        if (inc.priority === 'P3 Medium' || inc.priority === 'P4 Low') {
          inc.priority = 'P2 High';
        }
        inc.updatedAt = now;
        inc.workNotes.unshift({
          id: `WN-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          author: 'SeaTable Automation',
          timestamp: now,
          text: `Rule "${rule.name}" moved status to In Progress due to SLA window.`,
        });
        updatedIds.add(inc.id);
        ruleMatchedAny = true;
        messages.push(`${inc.id}: moved to In Progress (SLA < 90m)`);
      } else if (rule.actionType === 'escalate_priority') {
        inc.priority = 'P1 Critical';
        inc.updatedAt = now;
        updatedIds.add(inc.id);
        ruleMatchedAny = true;
        messages.push(`${inc.id}: escalated to P1 Critical`);
      }
    }

    if (ruleMatchedAny) {
      rule.runCount += 1;
      rule.lastTriggered = now;
      executedRules += 1;
    }
  }

  persistSnapshot(db);
  return {
    executedRules,
    updatedIncidentIds: Array.from(updatedIds),
    messages,
  };
}

function nextId(prefix: string, existingIds: string[], startFrom: number): string {
  const nums = existingIds
    .map((id) => {
      const m = id.match(/\d+$/);
      return m ? parseInt(m[0], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const maxNum = nums.length > 0 ? Math.max(...nums) : startFrom;
  return `${prefix}-${maxNum + 1}`;
}

export function createIncident(input: Partial<Incident>): {
  incident: Incident;
  automation: AutomationExecutionSummary;
} {
  const db = ensureLoaded();
  const now = new Date().toISOString();
  const slaHoursByPriority: Record<string, number> = {
    'P1 Critical': 4,
    'P2 High': 8,
    'P3 Medium': 24,
    'P4 Low': 48,
  };
  const priority = input.priority || 'P3 Medium';
  const slaTargetHours = input.slaTargetHours ?? slaHoursByPriority[priority] ?? 24;

  const incident: Incident = {
    id: nextId(
      'INC',
      db.incidents.map((i) => i.id),
      1042,
    ),
    title: (input.title || 'Untitled IT Request').trim(),
    type: input.type || 'Incident',
    status: input.status || 'Open',
    priority,
    category: input.category || 'Endpoint Hardware',
    requesterName: (input.requesterName || 'Jordan Vance').trim(),
    requesterDept: (input.requesterDept || 'Operations').trim(),
    assigneeId: input.assigneeId ?? null,
    linkedAssetId: input.linkedAssetId ?? null,
    slaTargetHours,
    slaRemainingMinutes: input.slaRemainingMinutes ?? slaTargetHours * 60,
    createdAt: now,
    updatedAt: now,
    description: (input.description || '').trim(),
    workNotes: input.workNotes || [],
  };

  db.incidents.unshift(incident);
  persistSnapshot(db);
  const automation = evaluateAutomations(incident.id);
  return { incident, automation };
}

export function updateIncident(
  id: string,
  patch: Partial<Incident> & { newWorkNote?: { author: string; text: string } },
): Incident | null {
  const db = ensureLoaded();
  const idx = db.incidents.findIndex((i) => i.id === id);
  if (idx === -1) return null;

  const current = db.incidents[idx];
  const now = new Date().toISOString();
  const nextNotes = [...current.workNotes];
  if (patch.newWorkNote && patch.newWorkNote.text.trim()) {
    nextNotes.unshift({
      id: `WN-${Date.now()}`,
      author: patch.newWorkNote.author || 'Elena Rostova',
      timestamp: now,
      text: patch.newWorkNote.text.trim(),
    });
  }

  const { newWorkNote: _ignored, ...restPatch } = patch;
  const updated: Incident = {
    ...current,
    ...restPatch,
    id: current.id,
    workNotes: nextNotes,
    updatedAt: now,
  };
  db.incidents[idx] = updated;
  persistSnapshot(db);
  return updated;
}

export function deleteIncident(id: string): boolean {
  const db = ensureLoaded();
  const lenBefore = db.incidents.length;
  db.incidents = db.incidents.filter((i) => i.id !== id);
  if (db.incidents.length !== lenBefore) {
    persistSnapshot(db);
    return true;
  }
  return false;
}

export function createAsset(input: Partial<ITAsset>): ITAsset {
  const db = ensureLoaded();
  const asset: ITAsset = {
    id: nextId(
      'AST',
      db.assets.map((a) => a.id),
      208,
    ),
    assetTag: (input.assetTag || `AST-${Math.floor(1000 + Math.random() * 9000)}`).trim().toUpperCase(),
    name: (input.name || 'New IT Asset').trim(),
    assetType: input.assetType || 'Laptop',
    status: input.status || 'Active',
    ownerName: (input.ownerName || 'IT Operations').trim(),
    department: (input.department || 'Engineering').trim(),
    location: (input.location || 'Berlin Hub').trim(),
    serialOrHost: (input.serialOrHost || 'SN-PENDING').trim(),
    warrantyExpiry: input.warrantyExpiry || '2028-12-31',
    costValue: Number(input.costValue) || 1500,
    custodianId: input.custodianId ?? null,
  };
  db.assets.unshift(asset);
  persistSnapshot(db);
  return asset;
}

export function updateAsset(id: string, patch: Partial<ITAsset>): ITAsset | null {
  const db = ensureLoaded();
  const idx = db.assets.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.assets[idx] = { ...db.assets[idx], ...patch, id };
  persistSnapshot(db);
  return db.assets[idx];
}

export function deleteAsset(id: string): boolean {
  const db = ensureLoaded();
  const lenBefore = db.assets.length;
  db.assets = db.assets.filter((a) => a.id !== id);
  if (db.assets.length !== lenBefore) {
    for (const inc of db.incidents) {
      if (inc.linkedAssetId === id) inc.linkedAssetId = null;
    }
    for (const chg of db.changes) {
      if (chg.linkedAssetId === id) chg.linkedAssetId = null;
    }
    persistSnapshot(db);
    return true;
  }
  return false;
}

export function createChange(input: Partial<ChangeRequest>): ChangeRequest {
  const db = ensureLoaded();
  const change: ChangeRequest = {
    id: nextId(
      'CHG',
      db.changes.map((c) => c.id),
      305,
    ),
    title: (input.title || 'Scheduled Infrastructure Change').trim(),
    status: input.status || 'Draft',
    risk: input.risk || 'Medium',
    windowStart: input.windowStart || new Date(Date.now() + 86400000 * 3).toISOString(),
    linkedAssetId: input.linkedAssetId ?? null,
    ownerId: input.ownerId ?? 'USR-01',
    rollbackPlan: (input.rollbackPlan || 'Revert configuration snapshot and verify service health.').trim(),
    approvers: input.approvers || [],
  };
  db.changes.unshift(change);
  persistSnapshot(db);
  return change;
}

export function updateChange(id: string, patch: Partial<ChangeRequest>): ChangeRequest | null {
  const db = ensureLoaded();
  const idx = db.changes.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.changes[idx] = { ...db.changes[idx], ...patch, id };
  persistSnapshot(db);
  return db.changes[idx];
}

export function deleteChange(id: string): boolean {
  const db = ensureLoaded();
  const lenBefore = db.changes.length;
  db.changes = db.changes.filter((c) => c.id !== id);
  if (db.changes.length !== lenBefore) {
    persistSnapshot(db);
    return true;
  }
  return false;
}

export function createAutomation(input: Partial<AutomationRule>): AutomationRule {
  const db = ensureLoaded();
  const rule: AutomationRule = {
    id: nextId(
      'AUT',
      db.automations.map((r) => r.id),
      4,
    ),
    name: (input.name || 'Custom SeaTable Routing Rule').trim(),
    triggerDescription:
      (input.triggerDescription || 'When matching incident condition occurs').trim(),
    actionDescription: (input.actionDescription || 'Apply automated triage action').trim(),
    conditionField: input.conditionField || 'category',
    conditionValue: input.conditionValue || 'Network',
    actionType: input.actionType || 'assign',
    actionTargetId: input.actionTargetId ?? 'USR-01',
    enabled: input.enabled ?? true,
    runCount: 0,
    lastTriggered: null,
  };
  db.automations.unshift(rule);
  persistSnapshot(db);
  return rule;
}

export function updateAutomation(id: string, patch: Partial<AutomationRule>): AutomationRule | null {
  const db = ensureLoaded();
  const idx = db.automations.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.automations[idx] = { ...db.automations[idx], ...patch, id };
  persistSnapshot(db);
  return db.automations[idx];
}
