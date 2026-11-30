/**
 * THE shared fictional dataset. Every scene reads from here and nowhere else,
 * so numbers, names and statuses match from scene to scene.
 *
 * Everything in this file is invented. Do not copy any name, email, ticket
 * number, URL or system identifier from the reference screenshots into it
 * (a test enforces this for the known strings — see dataset.test.ts).
 *
 * Request-system names stay generic on purpose, as in the pitch.
 */

/** 0 = before day one; 1..3 = onboarding days. */
export type Day = 0 | 1 | 2 | 3;
export const DAYS: readonly Day[] = [0, 1, 2, 3];

export const DAY_LABELS: Record<Day, string> = {
  0: 'Before day one',
  1: 'Day 1',
  2: 'Day 2',
  3: 'Day 3',
};

export type PersonRole = 'new-hire' | 'manager' | 'vendor-manager' | 'approver' | 'kb-owner';

export interface Person {
  id: string;
  name: string;
  title: string;
  org: string;
  role: PersonRole;
  /** Initials for avatars. */
  initials: string;
}

export interface NewHire extends Person {
  team: string;
  /** ISO date of Day 1. */
  startDate: string;
  vendor: string;
  managerId: string;
  vendorManagerId: string;
}

export type RequestType = 'access' | 'software' | 'environment' | 'it';

/** Generic request-system names (no real CVS system names). */
export const REQUEST_SYSTEMS = {
  itPortal: 'IT request portal',
  access: 'Access management',
  software: 'Software request portal',
} as const;
export type RequestSystem = (typeof REQUEST_SYSTEMS)[keyof typeof REQUEST_SYSTEMS];

export type RequestStatus =
  | 'not_filed'
  | 'submitted'
  | 'in_review'
  | 'stuck'
  | 'escalated'
  | 'done';

export const STATUS_LABELS: Record<RequestStatus, string> = {
  not_filed: 'Not filed',
  submitted: 'Submitted',
  in_review: 'Waiting for approval',
  stuck: 'Stuck',
  escalated: 'Escalated',
  done: 'Done',
};

export interface OnboardingRequest {
  /** Fake ID. Prefix "REQ-D-" is invented and must not resemble a real ticket format. */
  id: string;
  title: string;
  type: RequestType;
  system: RequestSystem;
  /** Person id — resolve with getPerson(). Change it here and every screen follows. */
  approverId: string;
  /** Typical wait as told by the knowledge base, e.g. "1–2 days". */
  typicalWait: string;
  dayFiled: Day;
  /** End-of-day status for each day. */
  statusByDay: Record<Day, RequestStatus>;
  /** Set when the request gets stuck and Ariadne escalates it. */
  escalation?: { day: Day; reason: string; escalatedToId: string };
  /** Knowledge-base document that explains it. */
  kbDocId: string;
}

export interface KbDocument {
  id: string;
  path: string;
  topic: string;
  ownerId: string;
  lastReviewed: string;
  appliesTo: string[];
}

export interface Milestone {
  id: string;
  label: string;
  /** Day on which the milestone is reached. */
  day: Day;
  /** Shared with Chiron in the optional vendor view (Proposal 2). */
  sharedWithVendor: boolean;
}

// ---------------------------------------------------------------------------
// People (all fictional)
// ---------------------------------------------------------------------------

export const PEOPLE: Person[] = [
  { id: 'p-maria', name: 'Maria Sosa', title: 'QA Engineer', org: 'Taller (contractor)', role: 'new-hire', initials: 'MS' },
  { id: 'p-daniel', name: 'Daniel Brooks', title: 'Engineering Manager, Rx Claims Portal', org: 'CVS Health', role: 'manager', initials: 'DB' },
  { id: 'p-lucia', name: 'Lucía Ferrer', title: 'Vendor Manager', org: 'Taller', role: 'vendor-manager', initials: 'LF' },
  { id: 'p-grace', name: 'Grace Holloway', title: 'Repository Owner, Rx Claims Portal', org: 'CVS Health', role: 'approver', initials: 'GH' },
  { id: 'p-owen', name: 'Owen Mitchell', title: 'Test Environments Lead', org: 'CVS Health', role: 'approver', initials: 'OM' },
  { id: 'p-nadia', name: 'Nadia Clarke', title: 'Endpoint Software Approver', org: 'CVS Health', role: 'approver', initials: 'NC' },
  { id: 'p-ruth', name: 'Ruth Adeyemi', title: 'Quality Tools Admin', org: 'CVS Health', role: 'approver', initials: 'RA' },
  { id: 'p-henry', name: 'Henry Walsh', title: 'Environments Platform Manager', org: 'CVS Health', role: 'approver', initials: 'HW' },
  { id: 'p-olivia', name: 'Olivia Grant', title: 'Onboarding Knowledge Owner, IT Onboarding', org: 'CVS Health', role: 'kb-owner', initials: 'OG' },
  { id: 'p-marcus', name: 'Marcus Reed', title: 'Knowledge Owner, Developer Enablement', org: 'CVS Health', role: 'kb-owner', initials: 'MR' },
];

export const NEW_HIRE: NewHire = {
  ...PEOPLE[0],
  team: 'Rx Claims Portal — QA',
  startDate: '2027-01-11',
  vendor: 'Taller',
  managerId: 'p-daniel',
  vendorManagerId: 'p-lucia',
};

// ---------------------------------------------------------------------------
// Requests — all standard requests for a QA engineer, all filed on Day 1.
// One gets stuck on Day 2 and is escalated; Maria is fully set up on Day 3.
// ---------------------------------------------------------------------------

const filedDay1 = (d2: RequestStatus, d3: RequestStatus): Record<Day, RequestStatus> => ({
  0: 'not_filed',
  1: 'submitted',
  2: d2,
  3: d3,
});

export const REQUESTS: OnboardingRequest[] = [
  {
    id: 'REQ-D-1001',
    title: 'Code repository access — Rx Claims Portal test suites',
    type: 'access',
    system: REQUEST_SYSTEMS.access,
    approverId: 'p-grace',
    typicalWait: '1 day',
    dayFiled: 1,
    statusByDay: filedDay1('done', 'done'),
    kbDocId: 'kb-repos',
  },
  {
    id: 'REQ-D-1002',
    title: 'QA test environment access',
    type: 'environment',
    system: REQUEST_SYSTEMS.access,
    approverId: 'p-owen',
    typicalWait: '1 day',
    dayFiled: 1,
    statusByDay: filedDay1('escalated', 'done'),
    escalation: {
      day: 2,
      reason: 'No response from the approver after the typical wait',
      escalatedToId: 'p-henry',
    },
    kbDocId: 'kb-environments',
  },
  {
    id: 'REQ-D-1003',
    title: 'Non-production test data access (read-only)',
    type: 'environment',
    system: REQUEST_SYSTEMS.access,
    approverId: 'p-owen',
    typicalWait: '1–2 days',
    dayFiled: 1,
    statusByDay: filedDay1('in_review', 'done'),
    kbDocId: 'kb-environments',
  },
  {
    id: 'REQ-D-1004',
    title: 'Developer tools install (IDE, browser drivers, runtime)',
    type: 'software',
    system: REQUEST_SYSTEMS.software,
    approverId: 'p-nadia',
    typicalWait: '1 day',
    dayFiled: 1,
    statusByDay: filedDay1('done', 'done'),
    kbDocId: 'kb-devtools',
  },
  {
    id: 'REQ-D-1005',
    title: 'API testing tool install',
    type: 'software',
    system: REQUEST_SYSTEMS.software,
    approverId: 'p-nadia',
    typicalWait: '1 day',
    dayFiled: 1,
    statusByDay: filedDay1('done', 'done'),
    kbDocId: 'kb-devtools',
  },
  {
    id: 'REQ-D-1006',
    title: 'Test management tool license',
    type: 'software',
    system: REQUEST_SYSTEMS.software,
    approverId: 'p-daniel',
    typicalWait: 'Same day',
    dayFiled: 1,
    statusByDay: filedDay1('done', 'done'),
    kbDocId: 'kb-devtools',
  },
  {
    id: 'REQ-D-1007',
    title: 'Defect tracker project access',
    type: 'access',
    system: REQUEST_SYSTEMS.access,
    approverId: 'p-ruth',
    typicalWait: '1 day',
    dayFiled: 1,
    statusByDay: filedDay1('done', 'done'),
    kbDocId: 'kb-team-pack',
  },
  {
    id: 'REQ-D-1008',
    title: 'Team channels and distribution lists',
    type: 'it',
    system: REQUEST_SYSTEMS.itPortal,
    approverId: 'p-daniel',
    typicalWait: 'Same day',
    dayFiled: 1,
    statusByDay: filedDay1('done', 'done'),
    kbDocId: 'kb-team-pack',
  },
];

// ---------------------------------------------------------------------------
// Knowledge base — mirrors the folder structure in the pitch (section 3).
// ---------------------------------------------------------------------------

export const KB_DOCUMENTS: KbDocument[] = [
  { id: 'kb-prestart', path: 'pre-start-checklist.md', topic: 'Everything you need before the VM works', ownerId: 'p-olivia', lastReviewed: '2026-12-14', appliesTo: ['all new hires'] },
  { id: 'kb-vm', path: 'vm-and-remote-access.md', topic: 'Virtual machine and remote access setup', ownerId: 'p-olivia', lastReviewed: '2026-12-02', appliesTo: ['all new hires'] },
  { id: 'kb-repos', path: 'access/code-repositories.md', topic: 'Request access to code repositories', ownerId: 'p-marcus', lastReviewed: '2026-11-15', appliesTo: ['engineers', 'QA'] },
  { id: 'kb-environments', path: 'access/environments.md', topic: 'Request access to test environments and test data', ownerId: 'p-marcus', lastReviewed: '2026-11-28', appliesTo: ['engineers', 'QA'] },
  { id: 'kb-devtools', path: 'software/developer-tools.md', topic: 'Install developer and testing tools', ownerId: 'p-marcus', lastReviewed: '2026-12-07', appliesTo: ['engineers', 'QA'] },
  { id: 'kb-contacts', path: 'contacts-and-approvers.md', topic: 'Who approves what, and who to contact when stuck', ownerId: 'p-olivia', lastReviewed: '2026-12-10', appliesTo: ['all new hires', 'managers'] },
  { id: 'kb-team-pack', path: 'teams/rx-claims-portal.md', topic: 'Rx Claims Portal team pack', ownerId: 'p-daniel', lastReviewed: '2026-12-01', appliesTo: ['Rx Claims Portal team'] },
];

// ---------------------------------------------------------------------------
// Onboarding milestones (the only data the optional Chiron view would receive)
// ---------------------------------------------------------------------------

export const MILESTONES: Milestone[] = [
  { id: 'm-prestart', label: 'Pre-start checklist sent', day: 0, sharedWithVendor: true },
  { id: 'm-vm', label: 'VM ready', day: 1, sharedWithVendor: true },
  { id: 'm-filed', label: 'All requests filed', day: 1, sharedWithVendor: true },
  { id: 'm-repo', label: 'Repository access granted', day: 2, sharedWithVendor: true },
  { id: 'm-tools', label: 'Developer tools installed', day: 2, sharedWithVendor: true },
  { id: 'm-env', label: 'Test environment access granted', day: 3, sharedWithVendor: true },
  { id: 'm-ready', label: 'Fully set up', day: 3, sharedWithVendor: true },
];

// ---------------------------------------------------------------------------
// Pitch figures (doc 01-cvs-pitch-ariadne) — for speaker notes and the finale.
// ---------------------------------------------------------------------------

export const PITCH = {
  groupSize: 15,
  blockedDaysToday: '5–10',
  blockedDaysWithAriadne: '1–3',
  hoursLostToday: '600–1,200',
  hoursLostWithAriadne: '120–360',
  hoursRecovered: '480–840',
  exampleRate: '$60/h',
  costToday: '$36,000–$72,000',
  costWithAriadne: '$7,200–$21,600',
  valueRecovered: '$28,800–$50,400',
  hoursRecoveredPerHireExpected: 44,
  valuePerHireExpected: '$2,640',
  cvsWide1000Hours: '44,000',
  cvsWide1000Value: '$2.64M',
  pilotDays: 60,
} as const;
