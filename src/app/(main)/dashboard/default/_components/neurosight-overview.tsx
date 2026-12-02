import Link from "next/link";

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
      href: "/cameras",
    },
    {
      label: "Open alerts",
      value: String(openAlerts).padStart(2, "0"),
      description: "Activity requiring review",
      icon: AlertTriangle,
      href: "/alerts",
    },
    {
      label: "Recent events",
      value: String(events.length).padStart(2, "0"),
      description: "Sample event records",
      icon: Activity,
      href: "/events",
    },
    {
      label: "Face profiles",
      value: String(people.length).padStart(2, "0"),
      description: "Illustrative sample profiles",
      icon: Fingerprint,
      href: "/people",
    },
  ];

  return (
    <section
      aria-label="Monitoring summary"
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3"
    >
      {summary.map(({ description, href, icon: Icon, label, value }) => (
        <Link
          className="block rounded-xl outline-none transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring"
          href={href}
          key={label}
        >
          <Card className="gap-0 py-3 transition-colors hover:bg-muted/30">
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
        </Link>
      ))}
    </section>
  );
}

function CameraCard({ camera }: { camera: (typeof cameras)[number] }) {
  const isConnected = camera.status === "connected";

  return (
    <Link
      className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      href={`/cameras/${camera.code}`}
    >
      <Card className="gap-0 overflow-hidden py-0 transition-colors hover:border-primary/40 hover:bg-muted/20">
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
    </Link>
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
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-3">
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
      <CardContent className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-3">
        {openAlerts.map((alert) => {
          const camera = cameras.find((item) => item.code === alert.cameraCode);

          return (
            <Link
              className="border-border flex gap-3 rounded-lg border p-3 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
              href="/alerts"
              key={alert.id}
            >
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
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}

function CameraHealthSummary() {
  const connectedCount = cameras.filter((camera) => camera.streamStatus === "live").length;
  const offlineCount = cameras.length - connectedCount;
  const passingCount = cameras.filter((camera) => camera.liveness.status === "pass").length;
  const spoofCount = cameras.filter((camera) => camera.liveness.status === "spoof-attempt").length;
  const uncheckedCount = cameras.filter((camera) => camera.liveness.status === "not-checked").length;

  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Camera health</CardTitle>
        <CardDescription>Sample connection and liveness status.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm">Connection</span>
          <div className="flex flex-wrap justify-end gap-2">
            <StatusBadge status="connected">{connectedCount} connected</StatusBadge>
            <StatusBadge status="offline">{offlineCount} offline</StatusBadge>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm">Liveness</span>
          <div className="flex flex-wrap justify-end gap-2">
            <StatusBadge status="connected">{passingCount} pass</StatusBadge>
            {spoofCount > 0 && <StatusBadge status="critical">{spoofCount} review</StatusBadge>}
            {uncheckedCount > 0 && <StatusBadge status="info">{uncheckedCount} unchecked</StatusBadge>}
          </div>
        </div>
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

function RecentEventsList() {
  const recentEvents = visibleEvents.slice(0, 5);

  return (
    <Card className="gap-0">
      <CardHeader className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <CardTitle>Recent events</CardTitle>
          <CardDescription className="mt-1">
            Latest sample activity across your cameras.
          </CardDescription>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link href="/events">
            <Activity aria-hidden="true" data-icon="inline-start" />
            View event log
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-3">
        {recentEvents.map((event) => {
          const camera = cameras.find((item) => item.code === event.cameraCode);

          return (
            <div
              className="border-border flex items-start justify-between gap-3 rounded-lg border p-3"
              key={event.id}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{event.activity}</p>
                <p className="text-muted-foreground mt-1 truncate text-xs">
                  {camera?.name ?? event.cameraCode} <span aria-hidden="true">·</span> {event.personLabel}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-muted-foreground text-xs">{event.time}</span>
                <StatusBadge status={event.status === "review" ? "review" : "info"}>
                  {event.status === "review" ? "Review" : "Logged"}
                </StatusBadge>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function QuickActions() {
  return (
    <section aria-label="Quick actions" className="flex flex-wrap items-center gap-2">
      <p className="text-muted-foreground mr-1 text-sm font-medium">Quick actions</p>
      <Button asChild size="sm" variant="outline">
        <Link href="/people/new">
          <Fingerprint aria-hidden="true" data-icon="inline-start" />
          Add person
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href="/cameras">
          <Camera aria-hidden="true" data-icon="inline-start" />
          Add camera
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href="/users/new">
          <ShieldCheck aria-hidden="true" data-icon="inline-start" />
          Add user
        </Link>
      </Button>
    </section>
  );
}

export function NeuroSightOverview() {
  return (
    <main className="@container/main mx-auto flex max-w-screen-2xl flex-col gap-4">
      <PageHeader
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/cameras">
                <Camera aria-hidden="true" data-icon="inline-start" />
                Camera feeds
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/events">
                <Activity aria-hidden="true" data-icon="inline-start" />
                Event logs
              </Link>
            </Button>
          </>
        }
        description="Camera health, security alerts, and recent activity in one place."
        eyebrow="NeuroSight monitoring"
        title="Dashboard"
      />
      <DemoBanner />
      <SummaryCards />
      <QuickActions />
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <CameraSection />
        </div>
        <div className="grid content-start gap-3 xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <AlertsPanel />
          <CameraHealthSummary />
          <MonitoringProfile />
        </div>
        <div className="min-w-0 xl:col-start-1 xl:row-start-2">
          <RecentEventsList />
        </div>
      </div>
    </main>
  );
}
