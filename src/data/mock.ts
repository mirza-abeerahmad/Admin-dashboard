export type CameraStatus = "connected" | "attention";
export type CameraProtocol = "IP" | "RTSP" | "USB";
export type LivenessStatus = "pass" | "spoof-attempt" | "not-checked";
export type PersonType = "owner" | "staff" | "family" | "visitor";
export type AlertSeverity = "critical" | "review" | "info";
export type UserRole = "owner" | "viewer" | "staff-agent";

export interface Camera {
  code: string;
  name: string;
  location: string;
  protocol: CameraProtocol;
  status: CameraStatus;
  streamStatus: "live" | "offline";
  fps: number;
  resolution: string;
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
}

export interface Alert {
  id: string;
  type: "restricted zone" | "loitering" | "unknown face" | "spoof attempt" | "camera offline";
  summary: string;
  cameraCode: string;
  time: string;
  severity: AlertSeverity;
  status: "open" | "acknowledged";
}

export interface EventRecord {
  id: string;
  cameraCode: string;
  activity: string;
  classification: string;
  time: string;
  status: "review" | "logged";
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "invited";
}

export interface Rule {
  id: string;
  name: string;
  profile: "Home Guard" | "Store Monitor";
  description: string;
  enabled: boolean;
}

export interface Zone {
  id: string;
  name: string;
  type: "entry" | "monitored" | "restricted";
  cameraCode: string;
}

export const cameras: Camera[] = [
  {
    code: "CAM-01",
    name: "Front entrance",
    location: "Main entrance",
    protocol: "RTSP",
    status: "connected",
    streamStatus: "live",
    fps: 24,
    resolution: "1920 × 1080",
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
    fps: 25,
    resolution: "1920 × 1080",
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
    fps: 0,
    resolution: "1280 × 720",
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
    fps: 20,
    resolution: "1920 × 1080",
    lastSeen: "3 min ago",
    liveness: { status: "pass", score: 94 },
  },
];

export const people: Person[] = [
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

export const alerts: Alert[] = [
  {
    id: "ALT-001",
    type: "restricted zone",
    summary: "Unrecognized entry into the stock room after closing.",
    cameraCode: "CAM-04",
    time: "09:41",
    severity: "critical",
    status: "open",
  },
  {
    id: "ALT-002",
    type: "loitering",
    summary: "Person remained near the entrance longer than expected.",
    cameraCode: "CAM-01",
    time: "09:35",
    severity: "review",
    status: "open",
  },
  {
    id: "ALT-003",
    type: "unknown face",
    summary: "Unfamiliar face observed in the monitored area.",
    cameraCode: "CAM-02",
    time: "09:28",
    severity: "review",
    status: "open",
  },
  {
    id: "ALT-004",
    type: "spoof attempt",
    summary: "Possible presentation attack flagged for manual review.",
    cameraCode: "CAM-01",
    time: "09:17",
    severity: "critical",
    status: "open",
  },
  {
    id: "ALT-005",
    type: "camera offline",
    summary: "Camera health check needs attention.",
    cameraCode: "CAM-03",
    time: "09:10",
    severity: "info",
    status: "open",
  },
  {
    id: "ALT-006",
    type: "restricted zone",
    summary: "A visitor crossed into a staff-only area.",
    cameraCode: "CAM-04",
    time: "08:56",
    severity: "review",
    status: "acknowledged",
  },
  {
    id: "ALT-007",
    type: "loitering",
    summary: "Extended dwell time detected by the sample rule.",
    cameraCode: "CAM-02",
    time: "08:42",
    severity: "info",
    status: "acknowledged",
  },
  {
    id: "ALT-008",
    type: "unknown face",
    summary: "A face profile has no matching sample record.",
    cameraCode: "CAM-01",
    time: "08:31",
    severity: "review",
    status: "acknowledged",
  },
];

const eventTemplates = [
  { activity: "Person detected", classification: "Recognized profile" },
  { activity: "Entry observed", classification: "Visitor" },
  { activity: "Zone boundary crossed", classification: "Staff" },
  { activity: "Loitering review", classification: "Unmatched profile" },
  { activity: "Person detected", classification: "Family" },
  { activity: "Access observed", classification: "Owner" },
  { activity: "Profile review", classification: "Unmatched profile" },
  { activity: "Camera health check", classification: "System event" },
] as const;

export const events: EventRecord[] = Array.from({ length: 60 }, (_, index) => {
  const template = eventTemplates[index % eventTemplates.length];
  const camera = cameras[index % cameras.length];
  const minute = String((59 - index) % 60).padStart(2, "0");

  return {
    id: `EVT-${String(index + 1).padStart(3, "0")}`,
    cameraCode: camera.code,
    activity: template.activity,
    classification: template.classification,
    time: `09:${minute}`,
    status: index % 7 === 0 ? "review" : "logged",
  };
});

export const mockUsers: DashboardUser[] = [
  { id: "USR-001", name: "Alex Morgan", email: "alex@example.test", role: "owner", status: "active" },
  { id: "USR-002", name: "Jordan Lee", email: "jordan@example.test", role: "staff-agent", status: "active" },
  { id: "USR-003", name: "Sam Rivera", email: "sam@example.test", role: "staff-agent", status: "active" },
  { id: "USR-004", name: "Taylor Kim", email: "taylor@example.test", role: "viewer", status: "active" },
  { id: "USR-005", name: "Casey Patel", email: "casey@example.test", role: "viewer", status: "invited" },
];

export const rules: Rule[] = [
  {
    id: "RUL-001",
    name: "After-hours entry",
    profile: "Home Guard",
    description: "Flag entry outside the sample schedule.",
    enabled: true,
  },
  {
    id: "RUL-002",
    name: "Restricted-zone crossing",
    profile: "Home Guard",
    description: "Review movement through private zones.",
    enabled: true,
  },
  {
    id: "RUL-003",
    name: "Unknown face review",
    profile: "Home Guard",
    description: "Highlight unmatched sample profiles.",
    enabled: false,
  },
  {
    id: "RUL-004",
    name: "Stock-room access",
    profile: "Store Monitor",
    description: "Review entry to storage areas.",
    enabled: true,
  },
  {
    id: "RUL-005",
    name: "Entrance loitering",
    profile: "Store Monitor",
    description: "Flag extended dwell near the entrance.",
    enabled: true,
  },
  {
    id: "RUL-006",
    name: "Camera health check",
    profile: "Store Monitor",
    description: "Surface cameras needing attention.",
    enabled: true,
  },
];

export const zones: Zone[] = [
  { id: "ZON-001", name: "Main entrance", type: "entry", cameraCode: "CAM-01" },
  { id: "ZON-002", name: "Sales floor", type: "monitored", cameraCode: "CAM-02" },
  { id: "ZON-003", name: "Stock room", type: "restricted", cameraCode: "CAM-04" },
];
