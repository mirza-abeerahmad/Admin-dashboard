export type CameraStatus = "connected" | "attention";
export type CameraProtocol = "IP" | "RTSP" | "USB";
export type LivenessStatus = "pass" | "spoof-attempt" | "not-checked";
export type PersonType = "owner" | "staff" | "family" | "visitor";
export type AlertSeverity = "critical" | "review" | "info";
export type AlertStatus = "open" | "acknowledged" | "false-alarm";
export type AlertChannel = "mobile-app" | "email" | "dashboard";
export type AlertDeliveryStatus = "sent" | "failed";
export type UserRole = "owner" | "viewer" | "staff-agent";
export type UserPermissionKey =
  | "viewLive"
  | "viewEvents"
  | "manageCameras"
  | "managePeople"
  | "manageRules"
  | "manageUsers"
  | "exportReports"
  | "manageSettings"
  | "acknowledgeAlerts";

export interface UserPermissionDefinition {
  key: UserPermissionKey;
  label: string;
  description: string;
}

export type RolePermissionDefaults = Record<UserRole, Record<UserPermissionKey, boolean>>;

export interface Camera {
  code: string;
  name: string;
  location: string;
  protocol: CameraProtocol;
  status: CameraStatus;
  streamStatus: "live" | "offline";
  streamUrl: string;
  fps: number;
  targetFps: number;
  resolution: string;
  uptime: string;
  lastReconnect: string;
  lastSeen: string;
  liveness: {
    status: LivenessStatus;
    score: number;
  };
}

export interface Person {
  id: string;
  name: string;
  type: PersonType;
  access: "active" | "pending";
  notes: string;
  photoCount: number;
  consentStatus: "granted" | "pending";
  enrolledDate: string;
  lastSeen: {
    cameraCode: string;
    time: string;
  } | null;
}

export interface Alert {
  id: string;
  type: "restricted zone" | "loitering" | "unknown face" | "spoof attempt" | "camera offline";
  summary: string;
  cameraCode: string;
  time: string;
  severity: AlertSeverity;
  status: AlertStatus;
  date: string;
  personLabel: string;
  sentAt: string;
  reviewedAt: string | null;
  delivery: Record<AlertChannel, AlertDeliveryStatus>;
}

export interface EventRecord {
  id: string;
  cameraCode: string;
  activity: string;
  classification: string;
  time: string;
  status: "review" | "logged";
  date: string;
  personLabel: string;
  eventType: "entry" | "exit" | "zone presence" | "idle" | "alert";
  trackId: string;
  details: string;
}

export interface ReportRecord {
  id: string;
  date: string;
  hour: number;
  cameraCode: string;
  personLabel: string;
  eventType: EventRecord["eventType"];
  alertType: Alert["type"] | null;
  isFalseAlarm: boolean;
  alertDelayMinutes: number | null;
}

export type AuditActionType = "login" | "person-enrolled" | "rule-changed" | "user-added";

export interface AuditLogRecord {
  id: string;
  date: string;
  time: string;
  user: string;
  actionType: AuditActionType;
  action: string;
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "disabled";
  lastLogin: string | null;
}

export interface Rule {
  id: string;
  name: string;
  profile: RuleProfile;
  templateId: string;
  description: string;
  cameraCodes: string[];
  zoneId: string | null;
  startTime: string;
  endTime: string;
  days: string[];
  severity: AlertSeverity;
  cooldownMinutes: number;
  channels: RuleChannel[];
  enabled: boolean;
}

export type RuleProfile = "Home Guard" | "Store Monitor";
export type RuleChannel = "mobile-app" | "email" | "dashboard";
export type ZoneType = "restricted" | "counter" | "entrance";

export interface RuleTemplate {
  id: string;
  name: string;
  description: string;
  severity: AlertSeverity;
}

export interface ZonePoint {
  x: number;
  y: number;
}

export interface Zone {
  id: string;
  name: string;
  type: ZoneType;
  cameraCode: string;
  polygon?: ZonePoint[];
}

export interface LivenessCheck {
  id: string;
  cameraCode: string;
  time: string;
  personLabel: string;
  score: number;
  result: "Real" | "Printed photo" | "Screen replay";
}

export interface ConnectionHealthPoint {
  id: string;
  cameraCode: string;
  time: string;
  status: "online" | "offline";
  note: string;
}

export interface CameraAccessAssignment {
  cameraCode: string;
  userId: string;
}

export const cameras: Camera[] = [
  {
    code: "CAM-01",
    name: "Front entrance",
    location: "Main entrance",
    protocol: "RTSP",
    status: "connected",
    streamStatus: "live",
    streamUrl: "rtsp://192.168.10.11:554/stream",
    fps: 24,
    targetFps: 25,
    resolution: "1920 × 1080",
    uptime: "99.2%",
    lastReconnect: "Today, 08:26",
    lastSeen: "Just now",
    liveness: { status: "spoof-attempt", score: 28 },
  },
  {
    code: "CAM-02",
    name: "Shop floor",
    location: "Sales floor",
    protocol: "IP",
    status: "connected",
    streamStatus: "live",
    streamUrl: "http://192.168.10.12/stream",
    fps: 25,
    targetFps: 25,
    resolution: "1920 × 1080",
    uptime: "99.8%",
    lastReconnect: "Yesterday, 21:14",
    lastSeen: "1 min ago",
    liveness: { status: "pass", score: 96 },
  },
  {
    code: "CAM-03",
    name: "Back entrance",
    location: "Loading bay",
    protocol: "RTSP",
    status: "attention",
    streamStatus: "offline",
    streamUrl: "rtsp://192.168.10.13:554/live",
    fps: 0,
    targetFps: 20,
    resolution: "1280 × 720",
    uptime: "92.4%",
    lastReconnect: "Today, 09:10",
    lastSeen: "18 min ago",
    liveness: { status: "not-checked", score: 0 },
  },
  {
    code: "CAM-04",
    name: "Stock room",
    location: "Storage area",
    protocol: "IP",
    status: "connected",
    streamStatus: "live",
    streamUrl: "http://192.168.10.14/video",
    fps: 20,
    targetFps: 20,
    resolution: "1920 × 1080",
    uptime: "99.5%",
    lastReconnect: "Today, 06:32",
    lastSeen: "3 min ago",
    liveness: { status: "pass", score: 94 },
  },
];

const livenessCheckSamples = [
  { time: "09:42", personLabel: "Jordan L.", score: 97 },
  { time: "09:36", personLabel: "Unknown visitor", score: 34 },
  { time: "09:29", personLabel: "Alex M.", score: 96 },
  { time: "09:21", personLabel: "Taylor K.", score: 94 },
  { time: "09:17", personLabel: "Unrecognized", score: 28 },
  { time: "09:08", personLabel: "Sam R.", score: 95 },
  { time: "08:57", personLabel: "Visitor", score: 98 },
  { time: "08:44", personLabel: "Jordan L.", score: 93 },
  { time: "08:31", personLabel: "Alex M.", score: 96 },
  { time: "08:16", personLabel: "Taylor K.", score: 97 },
] as const;

export const livenessChecks: LivenessCheck[] = cameras.flatMap((camera) =>
  livenessCheckSamples.map((sample, index) => {
    const isSpoofAttempt = camera.liveness.status === "spoof-attempt" && (index === 1 || index === 4);
    const result: LivenessCheck["result"] = isSpoofAttempt
      ? index === 1
        ? "Printed photo"
        : "Screen replay"
      : "Real";

    return {
      id: `${camera.code}-LIVE-${String(index + 1).padStart(2, "0")}`,
      cameraCode: camera.code,
      time: sample.time,
      personLabel: sample.personLabel,
      score: isSpoofAttempt ? sample.score : Math.max(sample.score, 95),
      result,
    };
  }),
);

const connectionTimeSlots = ["08:00", "08:15", "08:30", "08:45", "09:00", "09:15", "09:30", "09:45"];

export const connectionHealth: ConnectionHealthPoint[] = cameras.flatMap((camera) =>
  connectionTimeSlots.map((time, index) => {
    const hadBriefInterruption = camera.code === "CAM-01" && index === 3;
    const isOffline = camera.streamStatus === "offline" || hadBriefInterruption;

    return {
      id: `${camera.code}-HEALTH-${index + 1}`,
      cameraCode: camera.code,
      time,
      status: isOffline ? "offline" : "online",
      note: isOffline ? "Stream unavailable" : "Connection healthy",
    };
  }),
);

const personSamples: Pick<Person, "id" | "name" | "type" | "access">[] = [
  { id: "P-001", name: "Alex Morgan", type: "owner", access: "active" },
  { id: "P-002", name: "Jordan Lee", type: "staff", access: "active" },
  { id: "P-003", name: "Sam Rivera", type: "staff", access: "active" },
  { id: "P-004", name: "Taylor Kim", type: "staff", access: "active" },
  { id: "P-005", name: "Casey Patel", type: "staff", access: "pending" },
  { id: "P-006", name: "Riley Morgan", type: "family", access: "active" },
  { id: "P-007", name: "Avery Morgan", type: "family", access: "active" },
  { id: "P-008", name: "Jamie Morgan", type: "family", access: "active" },
  { id: "P-009", name: "Drew Morgan", type: "family", access: "active" },
  { id: "P-010", name: "Quinn Morgan", type: "family", access: "active" },
  { id: "P-011", name: "Robin Ellis", type: "visitor", access: "active" },
  { id: "P-012", name: "Charlie Woods", type: "visitor", access: "active" },
  { id: "P-013", name: "Skyler Reed", type: "visitor", access: "active" },
  { id: "P-014", name: "Emerson Blake", type: "visitor", access: "active" },
  { id: "P-015", name: "Finley James", type: "visitor", access: "active" },
  { id: "P-016", name: "Dakota Lane", type: "visitor", access: "active" },
  { id: "P-017", name: "Harper Gray", type: "visitor", access: "active" },
  { id: "P-018", name: "Reese Taylor", type: "visitor", access: "active" },
];

const personEnrollmentDates = [
  "Oct 12, 2026",
  "Oct 18, 2026",
  "Oct 22, 2026",
  "Oct 29, 2026",
  "Nov 02, 2026",
  "Nov 05, 2026",
  "Nov 08, 2026",
  "Nov 11, 2026",
  "Nov 14, 2026",
  "Nov 16, 2026",
];

const personLastSeenSamples: NonNullable<Person["lastSeen"]>[] = [
  { cameraCode: "CAM-01", time: "Today, 09:35" },
  { cameraCode: "CAM-02", time: "Today, 09:28" },
  { cameraCode: "CAM-04", time: "Today, 08:56" },
  { cameraCode: "CAM-01", time: "Yesterday, 18:42" },
  { cameraCode: "CAM-03", time: "Yesterday, 16:10" },
];

export const people: Person[] = personSamples.map((person, index) => ({
  ...person,
  notes: "Sample profile notes.",
  photoCount: 3 + (index % 3),
  consentStatus: person.access === "active" ? "granted" : "pending",
  enrolledDate: personEnrollmentDates[index % personEnrollmentDates.length] ?? "Oct 01, 2026",
  lastSeen:
    index % 6 === 5
      ? null
      : (personLastSeenSamples[index % personLastSeenSamples.length] ?? null),
}));

export const alerts: Alert[] = [
  {
    id: "ALT-001",
    type: "restricted zone",
    summary: "Unrecognized entry into the stock room after closing.",
    cameraCode: "CAM-04",
    time: "09:41",
    severity: "critical",
    status: "open",
    date: "2026-11-27",
    personLabel: "Unknown",
    sentAt: "09:41",
    reviewedAt: null,
    delivery: { "mobile-app": "sent", email: "sent", dashboard: "sent" },
  },
  {
    id: "ALT-002",
    type: "loitering",
    summary: "Person remained near the entrance longer than expected.",
    cameraCode: "CAM-01",
    time: "09:35",
    severity: "review",
    status: "open",
    date: "2026-11-27",
    personLabel: "Robin Ellis",
    sentAt: "09:36",
    reviewedAt: null,
    delivery: { "mobile-app": "sent", email: "failed", dashboard: "sent" },
  },
  {
    id: "ALT-003",
    type: "unknown face",
    summary: "Unfamiliar face observed in the monitored area.",
    cameraCode: "CAM-02",
    time: "09:28",
    severity: "review",
    status: "open",
    date: "2026-11-27",
    personLabel: "Unknown",
    sentAt: "09:28",
    reviewedAt: null,
    delivery: { "mobile-app": "failed", email: "sent", dashboard: "sent" },
  },
  {
    id: "ALT-004",
    type: "spoof attempt",
    summary: "Possible presentation attack flagged for manual review.",
    cameraCode: "CAM-01",
    time: "09:17",
    severity: "critical",
    status: "open",
    date: "2026-11-27",
    personLabel: "Unknown",
    sentAt: "09:18",
    reviewedAt: null,
    delivery: { "mobile-app": "sent", email: "sent", dashboard: "sent" },
  },
  {
    id: "ALT-005",
    type: "camera offline",
    summary: "Camera health check needs attention.",
    cameraCode: "CAM-03",
    time: "09:10",
    severity: "info",
    status: "open",
    date: "2026-11-27",
    personLabel: "Unknown",
    sentAt: "09:10",
    reviewedAt: null,
    delivery: { "mobile-app": "failed", email: "sent", dashboard: "sent" },
  },
  {
    id: "ALT-006",
    type: "restricted zone",
    summary: "A visitor crossed into a staff-only area.",
    cameraCode: "CAM-04",
    time: "08:56",
    severity: "review",
    status: "acknowledged",
    date: "2026-11-27",
    personLabel: "Charlie Woods",
    sentAt: "08:57",
    reviewedAt: "09:12",
    delivery: { "mobile-app": "sent", email: "sent", dashboard: "sent" },
  },
  {
    id: "ALT-007",
    type: "loitering",
    summary: "Extended dwell time detected by the sample rule.",
    cameraCode: "CAM-02",
    time: "08:42",
    severity: "info",
    status: "acknowledged",
    date: "2026-11-27",
    personLabel: "Jordan Lee",
    sentAt: "08:42",
    reviewedAt: "09:01",
    delivery: { "mobile-app": "failed", email: "sent", dashboard: "sent" },
  },
  {
    id: "ALT-008",
    type: "unknown face",
    summary: "A face profile has no matching sample record.",
    cameraCode: "CAM-01",
    time: "08:31",
    severity: "review",
    status: "false-alarm",
    date: "2026-11-27",
    personLabel: "Unknown",
    sentAt: "08:31",
    reviewedAt: "08:49",
    delivery: { "mobile-app": "sent", email: "sent", dashboard: "sent" },
  },
];

const eventTemplates: {
  activity: string;
  classification: string;
  eventType: EventRecord["eventType"];
  details: string;
}[] = [
  {
    activity: "Entry observed",
    classification: "Recognized profile",
    eventType: "entry",
    details: "A person entered the monitored area.",
  },
  {
    activity: "Exit observed",
    classification: "Visitor",
    eventType: "exit",
    details: "A person exited the monitored area.",
  },
  {
    activity: "Zone boundary crossed",
    classification: "Staff",
    eventType: "zone presence",
    details: "A person was present inside a monitored zone.",
  },
  {
    activity: "Loitering review",
    classification: "Unmatched profile",
    eventType: "idle",
    details: "Sample activity remained stationary longer than expected.",
  },
  {
    activity: "Person detected",
    classification: "Family",
    eventType: "entry",
    details: "A known profile was observed in the monitored area.",
  },
  {
    activity: "Access observed",
    classification: "Owner",
    eventType: "zone presence",
    details: "A known profile was observed near a monitored zone.",
  },
  {
    activity: "Profile review",
    classification: "Unmatched profile",
    eventType: "alert",
    details: "A sample profile match requires manual review.",
  },
  {
    activity: "Camera health check",
    classification: "System event",
    eventType: "alert",
    details: "A sample camera health event was recorded.",
  },
] as const;

export const events: EventRecord[] = Array.from({ length: 60 }, (_, index) => {
  const template = eventTemplates[index % eventTemplates.length];
  const camera = cameras[index % cameras.length];
  const person = people[(index * 7) % people.length];
  const minute = String((59 - index) % 60).padStart(2, "0");
  const day = 27 - Math.floor(index / 20);
  const date = `2026-11-${String(day).padStart(2, "0")}`;
  const personLabel = index % 6 === 3 ? "Unknown" : (person?.name ?? "Unknown");

  return {
    id: `EVT-${String(index + 1).padStart(3, "0")}`,
    cameraCode: camera.code,
    activity: template.activity,
    classification: template.classification,
    time: `09:${minute}`,
    status: index % 7 === 0 ? "review" : "logged",
    date,
    personLabel,
    eventType: template.eventType,
    trackId: `TRK-${String(1000 + index).padStart(4, "0")}`,
    details: template.details,
  };
});

const reportEventTypes: EventRecord["eventType"][] = [
  "entry",
  "exit",
  "zone presence",
  "idle",
  "alert",
  "entry",
];
const reportAlertTypes: Alert["type"][] = [
  "restricted zone",
  "loitering",
  "unknown face",
  "spoof attempt",
  "camera offline",
];
const reportHours = [8, 9, 9, 10, 11, 11, 12, 13, 14, 15, 16, 17];

export const reportHistory: ReportRecord[] = Array.from({ length: 360 }, (_, index) => {
  const dayIndex = Math.floor(index / 12);
  const occurrence = index % 12;
  const date = new Date(Date.UTC(2026, 10, 27 - dayIndex)).toISOString().slice(0, 10);
  const alertType = index % 4 === 0 ? reportAlertTypes[Math.floor(index / 4) % reportAlertTypes.length] ?? null : null;
  const person = people[(index * 5 + dayIndex) % people.length];

  return {
    id: `RPT-${String(index + 1).padStart(3, "0")}`,
    date,
    hour: reportHours[(occurrence + dayIndex) % reportHours.length] ?? 12,
    cameraCode: cameras[(index + dayIndex) % cameras.length]?.code ?? "CAM-01",
    personLabel: index % 7 === 0 ? "Unknown" : (person?.name ?? "Unknown"),
    eventType: reportEventTypes[(occurrence + dayIndex) % reportEventTypes.length] ?? "entry",
    alertType,
    isFalseAlarm: alertType !== null && index % 20 === 0,
    alertDelayMinutes: alertType === null ? null : 3 + ((index * 7) % 18),
  };
});

export const auditLog: AuditLogRecord[] = [
  {
    id: "AUD-001",
    date: "2026-11-27",
    time: "09:44",
    user: "Alex Morgan",
    actionType: "login",
    action: "Signed in to the owner workspace.",
  },
  {
    id: "AUD-002",
    date: "2026-11-27",
    time: "09:32",
    user: "Jordan Lee",
    actionType: "person-enrolled",
    action: "Added sample face profile: Reese Taylor.",
  },
  {
    id: "AUD-003",
    date: "2026-11-27",
    time: "09:18",
    user: "Alex Morgan",
    actionType: "rule-changed",
    action: "Updated the Restricted-zone entry rule.",
  },
  {
    id: "AUD-004",
    date: "2026-11-26",
    time: "18:20",
    user: "Alex Morgan",
    actionType: "user-added",
    action: "Invited sample user Casey Patel.",
  },
  {
    id: "AUD-005",
    date: "2026-11-26",
    time: "16:03",
    user: "Sam Rivera",
    actionType: "login",
    action: "Signed in to the staff workspace.",
  },
  {
    id: "AUD-006",
    date: "2026-11-25",
    time: "14:47",
    user: "Alex Morgan",
    actionType: "person-enrolled",
    action: "Updated sample profile: Charlie Woods.",
  },
  {
    id: "AUD-007",
    date: "2026-11-25",
    time: "11:12",
    user: "Jordan Lee",
    actionType: "rule-changed",
    action: "Paused the Idle worker rule.",
  },
  {
    id: "AUD-008",
    date: "2026-11-24",
    time: "08:57",
    user: "Alex Morgan",
    actionType: "user-added",
    action: "Added sample viewer Taylor Kim.",
  },
];

export const mockUsers: DashboardUser[] = [
  {
    id: "USR-001",
    name: "Alex Morgan",
    email: "alex@example.test",
    role: "owner",
    status: "active",
    lastLogin: "Today, 09:44",
  },
  {
    id: "USR-002",
    name: "Jordan Lee",
    email: "jordan@example.test",
    role: "staff-agent",
    status: "active",
    lastLogin: "Today, 08:42",
  },
  {
    id: "USR-003",
    name: "Sam Rivera",
    email: "sam@example.test",
    role: "staff-agent",
    status: "active",
    lastLogin: "Yesterday, 18:20",
  },
  {
    id: "USR-004",
    name: "Taylor Kim",
    email: "taylor@example.test",
    role: "viewer",
    status: "active",
    lastLogin: "Nov 25, 2026",
  },
  {
    id: "USR-005",
    name: "Casey Patel",
    email: "casey@example.test",
    role: "viewer",
    status: "disabled",
    lastLogin: null,
  },
];

export const userPermissionDefinitions: UserPermissionDefinition[] = [
  { key: "viewLive", label: "View live", description: "Open the mock camera live-view page." },
  { key: "viewEvents", label: "View events", description: "Review sample alerts and event history." },
  { key: "manageCameras", label: "Manage cameras", description: "Edit sample camera settings and access." },
  { key: "managePeople", label: "Manage people", description: "Create and edit sample face profiles." },
  { key: "manageRules", label: "Manage rules", description: "Edit sample monitoring rules and zones." },
  { key: "manageUsers", label: "Manage users", description: "Invite and update sample user records." },
  { key: "exportReports", label: "Export reports", description: "Access sample report export controls." },
  { key: "manageSettings", label: "Manage settings", description: "Change sample workspace preferences." },
  { key: "acknowledgeAlerts", label: "Acknowledge alerts", description: "Mark sample alerts as reviewed." },
];

export const defaultRolePermissions: RolePermissionDefaults = {
  owner: {
    viewLive: true,
    viewEvents: true,
    manageCameras: true,
    managePeople: true,
    manageRules: true,
    manageUsers: true,
    exportReports: true,
    manageSettings: true,
    acknowledgeAlerts: true,
  },
  viewer: {
    viewLive: true,
    viewEvents: true,
    manageCameras: false,
    managePeople: false,
    manageRules: false,
    manageUsers: false,
    exportReports: true,
    manageSettings: false,
    acknowledgeAlerts: true,
  },
  "staff-agent": {
    viewLive: true,
    viewEvents: true,
    manageCameras: true,
    managePeople: true,
    manageRules: true,
    manageUsers: false,
    exportReports: false,
    manageSettings: false,
    acknowledgeAlerts: true,
  },
};

export const cameraAccessAssignments: CameraAccessAssignment[] = [
  { cameraCode: "CAM-01", userId: "USR-001" },
  { cameraCode: "CAM-01", userId: "USR-002" },
  { cameraCode: "CAM-01", userId: "USR-004" },
  { cameraCode: "CAM-02", userId: "USR-001" },
  { cameraCode: "CAM-02", userId: "USR-003" },
  { cameraCode: "CAM-03", userId: "USR-001" },
  { cameraCode: "CAM-03", userId: "USR-002" },
  { cameraCode: "CAM-04", userId: "USR-001" },
  { cameraCode: "CAM-04", userId: "USR-003" },
  { cameraCode: "CAM-04", userId: "USR-004" },
];

export const ruleTemplates: Record<RuleProfile, RuleTemplate[]> = {
  "Home Guard": [
    {
      id: "unknown-face-alert",
      name: "Unknown face alert",
      description: "Notify when an unrecognized person appears in a monitored area.",
      severity: "critical",
    },
    {
      id: "late-night-entry",
      name: "Late-night entry",
      description: "Flag entry activity during overnight hours.",
      severity: "critical",
    },
    {
      id: "entry-exit-log",
      name: "Entry/exit log",
      description: "Keep a sample activity log for arrivals and departures.",
      severity: "info",
    },
  ],
  "Store Monitor": [
    {
      id: "idle-worker",
      name: "Idle worker",
      description: "Review extended inactivity in the monitored work area.",
      severity: "review",
    },
    {
      id: "empty-counter",
      name: "Empty counter",
      description: "Notify when the sample checkout counter is left unattended.",
      severity: "review",
    },
    {
      id: "unstaffed-shop",
      name: "Unstaffed shop",
      description: "Flag periods when the sales area appears to have no staff present.",
      severity: "critical",
    },
    {
      id: "crowd-limit",
      name: "Crowd limit",
      description: "Review activity when the sample crowd threshold is exceeded.",
      severity: "review",
    },
    {
      id: "restricted-zone-entry",
      name: "Restricted-zone entry",
      description: "Notify when someone enters a restricted sample zone.",
      severity: "critical",
    },
  ],
};

export const customRuleTemplate: RuleTemplate = {
  id: "custom",
  name: "Custom rule",
  description: "Custom monitoring rule configured for this sample profile.",
  severity: "review",
};

export const rules: Rule[] = [
  {
    id: "RUL-001",
    name: "Unknown face alert",
    profile: "Home Guard",
    templateId: "unknown-face-alert",
    description: "Notify when an unrecognized person appears in a monitored area.",
    cameraCodes: ["CAM-01"],
    zoneId: "ZON-001",
    startTime: "00:00",
    endTime: "23:59",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    severity: "critical",
    cooldownMinutes: 5,
    channels: ["mobile-app", "dashboard"],
    enabled: true,
  },
  {
    id: "RUL-002",
    name: "Late-night entry",
    profile: "Home Guard",
    templateId: "late-night-entry",
    description: "Flag entry activity during overnight hours.",
    cameraCodes: ["CAM-01"],
    zoneId: "ZON-001",
    startTime: "22:00",
    endTime: "05:00",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    severity: "critical",
    cooldownMinutes: 10,
    channels: ["email", "dashboard"],
    enabled: true,
  },
  {
    id: "RUL-003",
    name: "Entry/exit log",
    profile: "Home Guard",
    templateId: "entry-exit-log",
    description: "Keep a sample activity log for arrivals and departures.",
    cameraCodes: ["CAM-01", "CAM-04"],
    zoneId: null,
    startTime: "00:00",
    endTime: "23:59",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    severity: "info",
    cooldownMinutes: 1,
    channels: ["dashboard"],
    enabled: true,
  },
  {
    id: "RUL-004",
    name: "Idle worker",
    profile: "Store Monitor",
    templateId: "idle-worker",
    description: "Review extended inactivity in the monitored work area.",
    cameraCodes: ["CAM-02"],
    zoneId: "ZON-002",
    startTime: "09:00",
    endTime: "18:00",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    severity: "review",
    cooldownMinutes: 15,
    channels: ["dashboard"],
    enabled: true,
  },
  {
    id: "RUL-005",
    name: "Empty counter",
    profile: "Store Monitor",
    templateId: "empty-counter",
    description: "Notify when the sample checkout counter is left unattended.",
    cameraCodes: ["CAM-02"],
    zoneId: "ZON-002",
    startTime: "09:00",
    endTime: "18:00",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    severity: "review",
    cooldownMinutes: 10,
    channels: ["mobile-app", "dashboard"],
    enabled: true,
  },
  {
    id: "RUL-006",
    name: "Unstaffed shop",
    profile: "Store Monitor",
    templateId: "unstaffed-shop",
    description: "Flag periods when the sales area appears to have no staff present.",
    cameraCodes: ["CAM-01", "CAM-02"],
    zoneId: null,
    startTime: "09:00",
    endTime: "18:00",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    severity: "critical",
    cooldownMinutes: 20,
    channels: ["email", "dashboard"],
    enabled: true,
  },
  {
    id: "RUL-007",
    name: "Crowd limit",
    profile: "Store Monitor",
    templateId: "crowd-limit",
    description: "Review activity when the sample crowd threshold is exceeded.",
    cameraCodes: ["CAM-02"],
    zoneId: "ZON-002",
    startTime: "09:00",
    endTime: "18:00",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    severity: "review",
    cooldownMinutes: 5,
    channels: ["mobile-app", "email", "dashboard"],
    enabled: true,
  },
  {
    id: "RUL-008",
    name: "Restricted-zone entry",
    profile: "Store Monitor",
    templateId: "restricted-zone-entry",
    description: "Notify when someone enters a restricted sample zone.",
    cameraCodes: ["CAM-04"],
    zoneId: "ZON-003",
    startTime: "00:00",
    endTime: "23:59",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    severity: "critical",
    cooldownMinutes: 5,
    channels: ["mobile-app", "email", "dashboard"],
    enabled: true,
  },
];

export const zones: Zone[] = [
  { id: "ZON-001", name: "Main entrance", type: "entrance", cameraCode: "CAM-01" },
  { id: "ZON-002", name: "Checkout counter", type: "counter", cameraCode: "CAM-02" },
  { id: "ZON-003", name: "Stock room", type: "restricted", cameraCode: "CAM-04" },
];
