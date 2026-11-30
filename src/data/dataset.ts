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
import { BRAND } from '../config/brand';


/** 0 = before day one; 1..3 = onboarding days. */
export type Day = 0 | 1 | 2 | 3;
export const DAYS: readonly Day[] = [0, 1, 2, 3];

export const DAY_LABELS: Record<Day, string> = {
  0: 'Before day one',
  1: 'Day 1',
  2: 'Day 2',
  3: 'Day 3',
};

export type PersonRole = 'new-hire' | 'manager' | 'vendor-manager' | 'approver' | 'kb-owner' | 'service-desk';

export interface Person {
  id: string;
  name: string;
  title: string;
  org: string;
  role: PersonRole;
  /** Initials for avatars. */
  initials: string;
  /** Fictional address on a reserved .example domain (never a real one). */
  email?: string;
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
  submitted: 'Requested',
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
  /** Time on dayFiled when the agent files it (before that: 'not_filed'). */
  timeFiled: string;
  /**
   * Status from the START of each day. Intra-day events (escalation) are
   * applied by statusAt() from their time onward.
   */
  statusByDay: Record<Day, RequestStatus>;
  /** Set when the request gets stuck and Ariadne escalates it. */
  /** Reminder the agent sends to the approver when the typical wait has passed. */
  reminder?: { day: Day; time: string };
  /** Set when the request gets stuck and the agent escalates it (from `time` on that day). */
  escalation?: { day: Day; time: string; reason: string; escalatedToId: string };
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
  /**
   * Day the main new hire reaches it. For milestones tied to requests this is
   * DERIVED from the request statuses (see milestonesAt); a test checks they agree.
   */
  day: Day;
  /** Shared with Chiron in the optional vendor view (Proposal 2). */
  sharedWithVendor: boolean;
  /** Reached when all these requests are done ('filed' rule: when all are filed). */
  requestIds?: string[];
  rule?: 'done' | 'filed';
  /** Time of day when a fixed (non-request) milestone is reached. */
  time?: string;
}

// ---------------------------------------------------------------------------
// People (all fictional)
// ---------------------------------------------------------------------------

export const PEOPLE: Person[] = [
  { id: 'p-maria', name: 'Maria Sosa', title: 'QA Engineer', org: 'Taller (contractor)', role: 'new-hire', initials: 'MS', email: 'maria.sosa@taller.example' },
  { id: 'p-daniel', name: 'Daniel Brooks', title: 'Engineering Manager, Rx Claims Portal', org: 'CVS Health', role: 'manager', initials: 'DB', email: 'daniel.brooks@cvs-health.example' },
  { id: 'p-lucia', name: 'Lucía Ferrer', title: 'Vendor Manager', org: 'Taller', role: 'vendor-manager', initials: 'LF', email: 'lucia.ferrer@taller.example' },
  { id: 'p-grace', name: 'Grace Holloway', title: 'Repository Owner, Rx Claims Portal', org: 'CVS Health', role: 'approver', initials: 'GH' },
  { id: 'p-owen', name: 'Owen Mitchell', title: 'Test Environments Lead', org: 'CVS Health', role: 'approver', initials: 'OM' },
  { id: 'p-nadia', name: 'Nadia Clarke', title: 'Endpoint Software Approver', org: 'CVS Health', role: 'approver', initials: 'NC' },
  { id: 'p-ruth', name: 'Ruth Adeyemi', title: 'Quality Tools Admin', org: 'CVS Health', role: 'approver', initials: 'RA' },
  { id: 'p-henry', name: 'Henry Walsh', title: 'Environments Platform Manager', org: 'CVS Health', role: 'approver', initials: 'HW' },
  { id: 'p-tomas', name: 'Tomás Ibarra', title: 'QA Engineer', org: 'Taller (contractor)', role: 'new-hire', initials: 'TI' },
  { id: 'p-priya', name: 'Priya Natarajan', title: 'Software Engineer', org: 'Taller (contractor)', role: 'new-hire', initials: 'PN' },
  { id: 'p-kenji', name: 'Kenji Watanabe', title: 'Software Engineer', org: 'Taller (contractor)', role: 'new-hire', initials: 'KW' },
  { id: 'p-ana', name: 'Ana Duarte', title: 'Data Analyst', org: 'Taller (contractor)', role: 'new-hire', initials: 'AD' },
  { id: 'p-olivia', name: 'Olivia Grant', title: 'Onboarding Knowledge Owner, IT Onboarding', org: 'CVS Health', role: 'kb-owner', initials: 'OG' },
  { id: 'p-jordan', name: 'Jordan Ellis', title: 'Service Desk Analyst', org: 'CVS Health', role: 'service-desk', initials: 'JE' },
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

/** Day 1 time at which the agent files everything at once, after the new hire confirms. */
export const FILED_TIME = '9:06 AM';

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
    timeFiled: FILED_TIME,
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
    timeFiled: FILED_TIME,
    statusByDay: filedDay1('stuck', 'done'),
    reminder: { day: 2, time: '9:30 AM' },
    escalation: {
      time: '2:00 PM',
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
    timeFiled: FILED_TIME,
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
    timeFiled: FILED_TIME,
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
    timeFiled: FILED_TIME,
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
    timeFiled: FILED_TIME,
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
    timeFiled: FILED_TIME,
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
    timeFiled: FILED_TIME,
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
  { id: 'kb-contacts', path: 'contacts-and-approvers.md', topic: 'Who approves what, and who to contact when stuck', ownerId: 'p-olivia', lastReviewed: '2026-09-30', appliesTo: ['all new hires', 'managers'] },
  { id: 'kb-team-pack', path: 'teams/rx-claims-portal.md', topic: 'Rx Claims Portal team pack', ownerId: 'p-daniel', lastReviewed: '2026-12-01', appliesTo: ['Rx Claims Portal team'] },
];

// ---------------------------------------------------------------------------
// Onboarding milestones (the only data the optional Chiron view would receive)
// ---------------------------------------------------------------------------

export const MILESTONES: Milestone[] = [
  { id: 'm-prestart', label: 'Pre-start checklist sent', day: 0, time: '3:38 PM', sharedWithVendor: true },
  { id: 'm-vm', label: 'VM ready', day: 1, time: '8:45 AM', sharedWithVendor: true },
  { id: 'm-filed', label: 'All requests filed', day: 1, sharedWithVendor: true, rule: 'filed', requestIds: REQUESTS.map((r) => r.id) },
  { id: 'm-repo', label: 'Repository access granted', day: 2, sharedWithVendor: true, requestIds: ['REQ-D-1001'] },
  { id: 'm-tools', label: 'Developer tools installed', day: 2, sharedWithVendor: true, requestIds: ['REQ-D-1004', 'REQ-D-1005'] },
  { id: 'm-env', label: 'Test environment access granted', day: 3, sharedWithVendor: true, requestIds: ['REQ-D-1002', 'REQ-D-1003'] },
  { id: 'm-ready', label: 'Fully set up', day: 3, sharedWithVendor: true, requestIds: REQUESTS.map((r) => r.id) },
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
  ftePeopleAt1000: '22',
  pilotDays: 60,
} as const;

// ---------------------------------------------------------------------------
// Before day one: contact points, pre-start checklist, troubleshooting topics.
// The checklist and Ariadne's answers render the SAME topic steps, so they can
// never contradict each other (pitch: "both come from one source").
// ---------------------------------------------------------------------------

export const CONTACTS = {
  /** Sender of the pre-start checklist (fictional, reserved .example domain). */
  onboardingSender: { name: `Onboarding at CVS Health`, email: 'onboarding@cvs-health.example' },
  /** Fictional number in the reserved 555-01xx range. */
  serviceDeskPhone: '1-800-555-0142',
  serviceDeskHours: '24/7',
  /** Generic name: no real Service Desk tool is named anywhere. */
  serviceDeskConsole: 'Service Desk console',
} as const;

export interface KbTopic {
  id: string;
  /** Knowledge-base document the answer comes from. */
  docId: string;
  /** The problem, as a new hire or an analyst would describe it. */
  problem: string;
  steps: string[];
}

export const KB_TOPICS: KbTopic[] = [
  {
    id: 'topic-vm-mfa',
    docId: 'kb-prestart',
    problem: "Can't log in to the virtual machine: the MFA prompt doesn't arrive",
    steps: [
      'Check the phone is online and the authenticator app is open, then select "Send again" once.',
      'If no prompt arrives within 2 minutes, use the 6-digit code shown in the authenticator app instead.',
      'If there is still no code (new or reset phone), the Service Desk re-registers MFA after verifying identity with the new-hire ID and the start date.',
      'Sign in again with the network ID from the welcome email and approve the new prompt.',
    ],
  },
  {
    id: 'topic-vm-first-login',
    docId: 'kb-vm',
    problem: 'Virtual machine shows "No desktops available" on first login',
    steps: [
      'Wait 15 minutes after the first password change: the desktop is assigned on first sign-in.',
      'Sign out of the remote-desktop app completely and sign in again.',
      'If it persists, call the Service Desk and give the new-hire ID and the error text.',
    ],
  },
];

KB_TOPICS.push({
  id: 'topic-run-ui-tests',
  docId: 'kb-devtools',
  problem: 'How do I run the UI test suite against the QA environment?',
  steps: [
    'Open the Rx Claims Portal test-suites repository in the IDE and install dependencies.',
    'Copy the QA settings template to a local settings file; never commit it.',
    'Run the smoke tests first; full regression runs only from the team pipeline.',
    'Results post to the team channel; failing tests link to the defect tracker.',
  ],
});

export interface ChecklistSection {
  id: string;
  title: string;
  items: string[];
  /** Topics whose steps are shown inline under this section. */
  topicIds?: string[];
}

export const PRESTART_CHECKLIST: { docId: string; newHireId: string; sections: ChecklistSection[] } = {
  docId: 'kb-prestart',
  newHireId: 'NH-D-30417',
  sections: [
    {
      id: 'vm',
      title: 'Get your virtual machine working',
      items: [
        'Install the remote-desktop app from the link in your welcome email.',
        'Sign in with your network ID and the temporary password, then change the password.',
        'Open the virtual machine once before Monday to check it starts.',
      ],
      topicIds: ['topic-vm-first-login'],
    },
    {
      id: 'mfa',
      title: 'Credentials and MFA',
      items: [
        'Register the authenticator app on your phone with the QR code from the welcome email.',
        'Keep the phone with you on day one: every VM sign-in asks for approval.',
      ],
      topicIds: ['topic-vm-mfa'],
    },
    {
      id: 'ready',
      title: 'What to have ready',
      items: [
        'Your new-hire ID and start date.',
        'A phone with the authenticator app.',
        'Your team and role, so the agent can build your checklist on day one.',
      ],
    },
    {
      id: 'service-desk',
      title: 'If something fails: what to tell the Service Desk',
      items: [
        "Say you are a new hire, give your start date, and say you can't sign in to your virtual machine.",
        'Give your new-hire ID and the exact error message.',
        'Mention the step of this checklist where it failed.',
      ],
    },
  ],
};

/** A call logged in the Service Desk console during the assist moment (fake ID). */
export const SERVICE_DESK_CALL = {
  id: 'CALL-D-2041',
  callerId: 'p-maria',
  analystId: 'p-jordan',
  topicId: 'topic-vm-mfa',
  day: 0 as Day,
};

// ---------------------------------------------------------------------------
// Days 1–3 in Teams: a step that still needs a human, an out-of-scope question.
// ---------------------------------------------------------------------------

export interface HumanStep {
  id: string;
  title: string;
  /** Request it unblocks. */
  requestId: string;
  form: string;
  whereToFind: string;
  whatToWrite: string;
  approverId: string;
  typicalWait: string;
  docId: string;
}

export const HUMAN_STEPS: HumanStep[] = [
  {
    id: 'hs-data-ack',
    title: 'Sign the test-data handling acknowledgement',
    requestId: 'REQ-D-1003',
    form: 'Test-data handling acknowledgement',
    whereToFind: 'IT request portal → Forms → Data access',
    whatToWrite: 'Purpose: "Read-only test data for QA on the Rx Claims Portal team." Duration: "Contract length."',
    approverId: 'p-daniel',
    typicalWait: 'Same day',
    docId: 'kb-environments',
  },
];

/** A question the knowledge base does not cover: the agent must say so and name a human. */
export const OUT_OF_SCOPE = {
  question: 'Can I expense a second monitor for working from home?',
  contactId: 'p-lucia',
  reason: 'Equipment and expenses for contractors are handled by their vendor, not by CVS onboarding.',
};

// ---------------------------------------------------------------------------
// Behind the scenes: keeping the knowledge base fresh, and the Artemis listing.
// ---------------------------------------------------------------------------

/** The demo's "today" for review-age calculations: Day 3 (start date + 2). */
export const DEMO_TODAY = '2027-01-13';
export const REVIEW_REMINDER_DAYS = 90;

/** An owner's edit to one document. Answers pass the revisions in force when they were given. */
export interface KbRevision {
  id: string;
  docId: string;
  editorId: string;
  /** New last-reviewed date of the document. */
  reviewedOn: string;
  topicId: string;
  stepIndex: number;
  before: string;
  after: string;
  note: string;
}

export const KB_REVISIONS: KbRevision[] = [
  {
    id: 'rev-smoke-profile',
    docId: 'kb-devtools',
    editorId: 'p-marcus',
    reviewedOn: DEMO_TODAY,
    topicId: 'topic-run-ui-tests',
    stepIndex: 2,
    before: 'Run the smoke tests first; full regression runs only from the team pipeline.',
    after: 'Run the smoke tests first with the new "qa-smoke" profile (about 4 minutes); full regression runs only from the team pipeline.',
    note: 'Smoke tests moved to the "qa-smoke" profile',
  },
];

/** Questions the agent could not answer this week, routed to the owner who should cover them. */
export interface KnowledgeGap {
  question: string;
  timesAsked: number;
  ownerId: string;
  /** Suggested document to extend. */
  docId: string;
}

export const KNOWLEDGE_GAPS: KnowledgeGap[] = [
  { question: OUT_OF_SCOPE.question, timesAsked: 3, ownerId: 'p-olivia', docId: 'kb-contacts' },
  { question: 'When is the QA test data refreshed?', timesAsked: 2, ownerId: 'p-marcus', docId: 'kb-environments' },
  { question: 'Which team channel do I post release sign-offs in?', timesAsked: 1, ownerId: 'p-daniel', docId: 'kb-team-pack' },
];

/** Fictional Artemis catalog content. No real asset, id or URL. */
export const ARTEMIS = {
  listing: {
    id: 'asset-d-ariadne',
    name: 'ariadne-onboarding-agent',
    displayName: BRAND.agentName,
    type: 'Agent',
    version: '1.0.0',
    description:
      'Onboarding agent in Teams and Slack: builds each new hire’s checklist, files and tracks their requests, and answers onboarding questions from the CVS-owned knowledge base.',
    ownerTeam: 'IT Onboarding',
    ownerId: 'p-olivia',
    builtBy: 'Taller',
    governance: ['PILOT', 'SECURITY REVIEWED'],
    channels: ['Teams', 'Slack'],
    listedOn: '2027-01-04',
  },
  others: [
    { name: 'policy-qa-assistant', displayName: 'Policy Q&A Assistant', type: 'Agent', summary: 'Answers HR policy questions from the published policy library.' },
    { name: 'incident-summary', displayName: 'Incident Summary', type: 'Skill', summary: 'Drafts a plain-language summary of an incident timeline.' },
    { name: 'a11y-checker', displayName: 'Accessibility Checker', type: 'Skill', summary: 'Checks a web page against accessibility guidelines and lists fixes.' },
    { name: 'data-dictionary-mcp', displayName: 'Data Dictionary', type: 'MCP Server', summary: 'Looks up field definitions in the enterprise data dictionary.' },
    { name: 'release-notes-drafter', displayName: 'Release Notes Drafter', type: 'Prompt', summary: 'Turns merged change titles into release notes for stakeholders.' },
  ],
};

// ---------------------------------------------------------------------------
// Optional add-on (Proposal 2): the Taller wave seen in Chiron.
// The main new hire's milestones are derived from her requests; the others'
// are given here directly (same start date, same day numbering).
// ---------------------------------------------------------------------------

export interface WaveHire {
  personId: string;
  /** Pseudonymous ID shared with Chiron instead of internal identifiers. */
  shareId: string;
  team: string;
  /** Day each milestone is reached (absent = not yet within Days 0–3). */
  reached?: Partial<Record<string, Day>>;
  /** Blocked on a milestone from a day until it is reached. */
  blocked?: { milestoneId: string; fromDay: Day };
}

export const WAVE: WaveHire[] = [
  { personId: NEW_HIRE.id, shareId: 'TLR-0417', team: NEW_HIRE.team },
  {
    personId: 'p-tomas',
    shareId: 'TLR-0418',
    team: 'Pharmacy Benefits — QA',
    reached: { 'm-prestart': 0, 'm-vm': 3, 'm-filed': 3 },
    blocked: { milestoneId: 'm-vm', fromDay: 1 },
  },
  {
    personId: 'p-priya',
    shareId: 'TLR-0419',
    team: 'Rx Claims Portal — Platform',
    reached: { 'm-prestart': 0, 'm-vm': 1, 'm-filed': 1, 'm-tools': 2, 'm-env': 3 },
    blocked: { milestoneId: 'm-repo', fromDay: 2 },
  },
  {
    personId: 'p-kenji',
    shareId: 'TLR-0420',
    team: 'Member Portal — Web',
    reached: { 'm-prestart': 0, 'm-vm': 1, 'm-filed': 1, 'm-repo': 2, 'm-tools': 2, 'm-env': 2, 'm-ready': 2 },
  },
  {
    personId: 'p-ana',
    shareId: 'TLR-0421',
    team: 'Pharmacy Analytics',
    reached: { 'm-prestart': 0, 'm-vm': 1, 'm-filed': 1, 'm-repo': 2, 'm-tools': 2, 'm-env': 3, 'm-ready': 3 },
  },
];

/** Exactly what leaves CVS for the Chiron view — and what never does. */
export const CHIRON_SHARING = {
  fields: [
    { key: 'who', label: 'New hire', detail: 'Name or pseudonymous ID' },
    { key: 'milestone', label: 'Milestone', detail: 'Reached, pending or blocked' },
    { key: 'date', label: 'Date', detail: 'When it was reached, or since when it is blocked' },
  ],
  neverShared: [
    'Request or ticket IDs',
    'Internal system names',
    'Knowledge-base content',
    'Approver names',
    'Patient, member or customer data',
  ],
  switchOff: 'CVS can switch this off at any time',
  approval: 'Requires CVS approval to share status outside CVS',
};

// ---------------------------------------------------------------------------
// Impact finale: "today" (needs discovered one at a time) vs with the agent.
// ---------------------------------------------------------------------------

/** Business days a typical wait takes when requests are discovered one by one. */
export const WAIT_DAYS: Record<string, number> = { 'Same day': 0.5, '1 day': 1, '1–2 days': 1.5 };

/** The pitch's order of discovery today: repository/team access, then tools, then environments. */
export const TODAY_STAGES: { id: string; label: string; requestIds: string[] }[] = [
  { id: 'access', label: 'Repository and team access', requestIds: ['REQ-D-1001', 'REQ-D-1007', 'REQ-D-1008'] },
  { id: 'tools', label: 'Tool installs', requestIds: ['REQ-D-1004', 'REQ-D-1005', 'REQ-D-1006'] },
  { id: 'environments', label: 'Environment access', requestIds: ['REQ-D-1002', 'REQ-D-1003'] },
];

/** Where each pitch figure comes from (doc 01-cvs-pitch-ariadne), for speaker notes. */
export const PITCH_SOURCES = {
  blockedDays: 'Pitch, executive summary table and §5.1: 5–10 blocked days today, 1–3 expected',
  perGroup: 'Pitch §5.1, observed baseline (Taller group of 15): 480–840 h recovered; $28,800–$50,400 at the $60/h example rate',
  cvsScale: 'Pitch §5.2: 1,000 new hires a year, expected case, 44,000 h, about 22 full-time people; $2.64M at $60/h',
  midpoint: "Pitch §5.1: today's midpoint is 7.5 blocked days",
  pilot: 'Pitch §6, pilot proposal: 60 days; success criteria',
  rate: 'Taller internal note: decide whether to keep the $60/h example figures next to [RATE]',
};

export const PILOT = {
  days: 60,
  scope: 'Phase 1 (guide and act) for one CVS area where Taller works, including request automation and the pre-start checklist',
  users: "Taller's next group of new contractors, open to other vendors' new hires in the same area",
  successCriteria: [
    '4 or fewer blocked days on average (target: 1–3)',
    'All standard requests submitted on day one',
    'Self-service rate of 60% or more',
    'Satisfaction of 4 out of 5 or higher',
  ],
};
