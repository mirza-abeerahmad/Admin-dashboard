import { Activity, AlertTriangle, Camera, Clock3, Fingerprint, Radio, ShieldCheck } from "lucide-react";

import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CameraPlaceholder,
  DemoBanner,
  PageHeader,
  StatusBadge,
} from "@/components/neurosight/foundation";
import { alerts, cameras, events, people, rules, zones } from "@/data/mock";

const visibleEvents = events.slice(0, 8);

function SummaryCards() {
  const connectedCameras = cameras.filter((camera) => camera.status === "connected").length;
  const openAlerts = alerts.filter((alert) => alert.status === "open").length;
  const attentionCount = cameras.length - connectedCameras;
  const summary = [
    {
      label: "Camera feeds",
      value: `${connectedCameras} / ${cameras.length}`,
      description: `${attentionCount} feed${attentionCount === 1 ? "" : "s"} need attention`,
      icon: Camera,
    },
    {
      label: "Open alerts",
      value: String(openAlerts).padStart(2, "0"),
      description: "Activity requiring review",
      icon: AlertTriangle,
    },
    {
      label: "Recent events",
      value: String(events.length).padStart(2, "0"),
      description: "Sample event records",
      icon: Activity,
    },
    {
      label: "Face profiles",
      value: String(people.length).padStart(2, "0"),
      description: "Illustrative sample profiles",
      icon: Fingerprint,
    },
  ];

  return (
    <section aria-label="Monitoring summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {summary.map(({ description, icon: Icon, label, value }) => (
        <Card className="gap-0 py-4" key={label}>
          <CardContent className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-muted-foreground text-sm">{label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
              <p className="text-muted-foreground mt-1 text-xs">{description}</p>
            </div>
            <span className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
              <Icon aria-hidden="true" className="size-4" />
            </span>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function CameraCard({ camera }: { camera: (typeof cameras)[number] }) {
  const isConnected = camera.status === "connected";

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <CardTitle className="truncate text-sm">{camera.name}</CardTitle>
          <CardDescription className="mt-1">
            {camera.code} <span aria-hidden="true">·</span> {camera.location}
          </CardDescription>
        </div>
        <StatusBadge status={camera.status} />
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <CameraPlaceholder offline={!isConnected} />
        <div className="text-muted-foreground mt-3 flex items-center justify-between gap-2 text-xs">
          <span>
            {camera.protocol} <span aria-hidden="true">·</span> {camera.resolution}
          </span>
          <span className="tabular-nums">{camera.fps} FPS</span>
        </div>
        <div className="text-muted-foreground mt-2 flex items-center justify-between gap-2 text-xs">
          <span>
            Liveness{" "}
            {camera.liveness.status === "pass"
              ? "verified"
              : camera.liveness.status === "spoof-attempt"
                ? "spoof attempt"
                : "not checked"}
          </span>
          <span className="flex items-center gap-1 tabular-nums">
            <Clock3 aria-hidden="true" className="size-3" />
            {camera.liveness.score}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function CameraSection() {
  return (
    <section aria-labelledby="camera-feeds-heading" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold" id="camera-feeds-heading">
            Camera feeds
          </h2>
          <p className="text-muted-foreground text-sm">Sample health and connection details. Previews are not connected.</p>
        </div>
        <Badge variant="outline">{cameras.length} cameras</Badge>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cameras.map((camera) => (
          <CameraCard camera={camera} key={camera.code} />
        ))}
      </div>
    </section>
  );
}

function AlertsPanel() {
  const openAlerts = alerts.filter((alert) => alert.status === "open");

  return (
    <Card className="gap-0">
      <CardHeader className="flex items-start justify-between gap-2">
        <div>
          <CardTitle>Needs attention</CardTitle>
          <CardDescription className="mt-1">Sample anomaly alerts from the monitoring rules.</CardDescription>
        </div>
        <Badge variant="secondary">{openAlerts.length} open</Badge>
      </CardHeader>
      <CardContent className="grid gap-3">
        {openAlerts.map((alert) => {
          const camera = cameras.find((item) => item.code === alert.cameraCode);

          return (
            <article className="border-border flex gap-3 rounded-lg border p-3" key={alert.id}>
              <span
                className={cn(
                  "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                  alert.severity === "critical"
                    ? "bg-destructive/10 text-destructive"
                    : alert.severity === "review"
                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      : "bg-muted text-muted-foreground",
                )}
              >
                <AlertTriangle aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium capitalize">{alert.type}</h3>
                  <StatusBadge status={alert.severity} />
                </div>
                <p className="text-muted-foreground mt-1 text-xs">{alert.summary}</p>
                <p className="text-muted-foreground mt-2 text-xs">
                  {camera?.name ?? alert.cameraCode} <span aria-hidden="true">·</span> {alert.time}
                </p>
              </div>
            </article>
          );
        })}
      </CardContent>
    </Card>
  );
}

function MonitoringProfile() {
  const enabledRules = rules.filter((rule) => rule.enabled);
  const profiles = Array.from(new Set(rules.map((rule) => rule.profile)));

  return (
    <Card className="gap-0">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Monitoring profile</CardTitle>
          <Badge variant="outline">Concept</Badge>
        </div>
        <CardDescription>Sample Home Guard and Store Monitor profiles.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-3">
          <span className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
            <ShieldCheck aria-hidden="true" className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium">Monitoring rules</p>
            <p className="text-muted-foreground text-xs">
              {enabledRules.length} enabled <span aria-hidden="true">·</span> {zones.length} sample zones
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {profiles.map((profile) => (
            <Badge key={profile} variant="secondary">
              {profile}
            </Badge>
          ))}
          <Badge variant="outline">
            {zones.filter((zone) => zone.type === "restricted").length} restricted zone
          </Badge>
        </div>
        <div className="border-border flex items-center gap-2 border-t pt-3">
          <Radio aria-hidden="true" className="text-muted-foreground size-4" />
          <p className="text-muted-foreground text-xs">Prototype rules are visual examples and are not active.</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ActivityTable() {
  return (
    <Card className="gap-0">
      <CardHeader className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription className="mt-1">
            Showing {visibleEvents.length} of {events.length} sample event records.
          </CardDescription>
        </div>
        <Button asChild size="sm" variant="outline">
          <a href="#activity-table">
            <Activity aria-hidden="true" data-icon="inline-start" />
            Activity log
          </a>
        </Button>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[38rem] text-left text-sm" id="activity-table">
            <thead className="bg-muted/50 text-muted-foreground text-xs">
              <tr>
                <th className="px-4 py-3 font-medium" scope="col">
                  Time
                </th>
                <th className="px-4 py-3 font-medium" scope="col">
                  Camera
                </th>
                <th className="px-4 py-3 font-medium" scope="col">
                  Activity
                </th>
                <th className="px-4 py-3 font-medium" scope="col">
                  Classification
                </th>
                <th className="px-4 py-3 font-medium" scope="col">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {visibleEvents.map((event) => {
                const camera = cameras.find((item) => item.code === event.cameraCode);

                return (
                  <tr key={event.id}>
                    <td className="text-muted-foreground px-4 py-3 tabular-nums">{event.time}</td>
                    <td className="px-4 py-3">{camera?.name ?? event.cameraCode}</td>
                    <td className="px-4 py-3">{event.activity}</td>
                    <td className="text-muted-foreground px-4 py-3">{event.classification}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={event.status === "review" ? "review" : "info"}>
                        {event.status === "review" ? "Review" : "Logged"}
                      </StatusBadge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export function NeuroSightOverview() {
  return (
    <main className="@container/main mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <>
            <Button asChild variant="outline">
              <a href="#camera-feeds-heading">
                <Camera aria-hidden="true" data-icon="inline-start" />
                Camera feeds
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="#activity-table">
                <Activity aria-hidden="true" data-icon="inline-start" />
                Event activity
              </a>
            </Button>
          </>
        }
        description="Camera health, security alerts, and recent activity in one place."
        eyebrow="NeuroSight monitoring"
        title="Dashboard"
      />
      <DemoBanner />
      <SummaryCards />
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,0.85fr)]">
        <CameraSection />
        <div className="grid content-start gap-4">
          <AlertsPanel />
          <MonitoringProfile />
        </div>
      </div>
      <ActivityTable />
    </main>
  );
}
