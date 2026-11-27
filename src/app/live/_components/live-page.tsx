"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";
import {
  BellRing,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  VideoOff,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "cn";

import { CameraPlaceholder, DemoBanner, EmptyState, PageHeader, StatusBadge } from "@/components/neurosight/foundation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Alert, Camera, EventRecord } from "@/data/mock";

type ViewMode = "single" | "grid";

function LivenessBadge({ camera }: { camera: Camera }) {
  const status =
    camera.liveness.status === "pass"
      ? "connected"
      : camera.liveness.status === "spoof-attempt"
        ? "critical"
        : "info";
  const label =
    camera.liveness.status === "pass"
      ? "Pass"
      : camera.liveness.status === "spoof-attempt"
        ? "Spoof attempt"
        : "Not checked";

  return <StatusBadge status={status}>{label}</StatusBadge>;
}

function CameraTile({ camera }: { camera: Camera }) {
  const tileRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isOffline = camera.streamStatus === "offline";

  useEffect(() => {
    function syncFullscreenState() {
      setIsFullscreen(document.fullscreenElement === tileRef.current);
    }

    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () => document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  async function toggleFullscreen() {
    const tile = tileRef.current;
    if (!tile) return;

    try {
      if (document.fullscreenElement === tile) {
        await document.exitFullscreen();
      } else {
        await tile.requestFullscreen();
      }
    } catch {
      toast("Fullscreen is unavailable in this browser.");
    }
  }

  return (
    <article
      className="overflow-hidden rounded-xl border bg-card shadow-sm fullscreen:flex fullscreen:min-h-0 fullscreen:flex-col fullscreen:rounded-none fullscreen:border-0 fullscreen:bg-background fullscreen:p-4 fullscreen:sm:p-6"
      ref={tileRef}
    >
      <header className="flex items-center justify-between gap-3 p-3 sm:px-4">
        <div className="min-w-0">
          <Link
            className="block truncate text-sm font-semibold underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href={`/cameras/${camera.code}`}
          >
            {camera.name}
          </Link>
          <p className="text-muted-foreground mt-0.5 text-xs">{camera.code} · {camera.location}</p>
        </div>
        <Button
          aria-label={isFullscreen ? `Exit fullscreen for ${camera.name}` : `View ${camera.name} fullscreen`}
          onClick={toggleFullscreen}
          size="icon-sm"
          title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          variant="ghost"
        >
          {isFullscreen ? <Minimize /> : <Maximize />}
        </Button>
      </header>

      <div className="relative overflow-hidden fullscreen:flex-1 fullscreen:content-center">
        <CameraPlaceholder
          className="rounded-none border-x-0 fullscreen:aspect-auto fullscreen:h-full fullscreen:min-h-[60vh]"
          offline={isOffline}
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <StatusBadge status={isOffline ? "offline" : "connected"}>
            {isOffline ? "Offline" : "Connected"}
          </StatusBadge>
          <div className="flex flex-wrap justify-end gap-2">
            <Badge variant="secondary">{camera.fps} FPS</Badge>
            <LivenessBadge camera={camera} />
          </div>
        </div>

        {isOffline ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 rounded-lg border bg-background/90 px-4 py-3 text-center shadow-sm">
              <VideoOff aria-hidden="true" className="text-muted-foreground size-5" />
              <p className="text-sm font-medium">Offline - reconnecting</p>
              <p className="text-muted-foreground text-xs">No live feed is connected in this demo.</p>
            </div>
          </div>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[20%] top-[23%] h-[43%] w-[20%] rounded-sm border-2 border-primary/80"
            >
              <span className="absolute -top-6 left-0 rounded-t-sm bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
                Ali - 94%
              </span>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[17%] top-[31%] h-[37%] w-[18%] rounded-sm border-2 border-amber-500/80"
            >
              <span className="absolute -top-6 left-0 rounded-t-sm bg-amber-500 px-1.5 py-0.5 text-[10px] text-amber-950">
                Unknown - 78%
              </span>
            </div>
            <Badge className="pointer-events-none absolute bottom-3 left-3 bg-background/85" variant="secondary">
              Illustrative labels only · not live detections
            </Badge>
          </>
        )}
      </div>
    </article>
  );
}

function ActivityPanel({ alerts, events }: { alerts: Alert[]; events: EventRecord[] }) {
  return (
    <aside className="grid content-start gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BellRing aria-hidden="true" className="text-muted-foreground size-4" />
            Active alerts
          </CardTitle>
          <CardDescription>{alerts.length} open sample alerts</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {alerts.length ? (
            alerts.map((alert) => (
              <div className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0" key={alert.id}>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium capitalize">{alert.type}</p>
                  <p className="text-muted-foreground mt-1 text-xs">{alert.cameraCode} · {alert.time}</p>
                </div>
                <StatusBadge status={alert.severity}>{alert.severity}</StatusBadge>
              </div>
            ))
          ) : (
            <EmptyState
              className="min-h-36"
              description="No open sample alerts are associated with these cameras."
              title="No active alerts"
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Latest events</CardTitle>
          <CardDescription>10 most recent sample records</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {events.length ? (
            events.map((event) => (
              <div className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0" key={event.id}>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{event.activity}</p>
                  <p className="text-muted-foreground mt-1 truncate text-xs">
                    {event.cameraCode} · {event.personLabel}
                  </p>
                </div>
                <span className="text-muted-foreground shrink-0 text-xs">{event.time}</span>
              </div>
            ))
          ) : (
            <EmptyState
              className="min-h-36"
              description="There are no sample events to display."
              title="No recent events"
            />
          )}
        </CardContent>
      </Card>
    </aside>
  );
}

export default function LivePage({
  alerts,
  cameras,
  events,
}: {
  alerts: Alert[];
  cameras: Camera[];
  events: EventRecord[];
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedCameraCode, setSelectedCameraCode] = useState(cameras[0]?.code ?? "");
  const [activityPanelOpen, setActivityPanelOpen] = useState(true);

  const visibleCameras =
    viewMode === "grid"
      ? cameras
      : cameras.filter((camera) => camera.code === selectedCameraCode).slice(0, 1);
  const openAlerts = alerts.filter((alert) => alert.status === "open");
  const latestEvents = useMemo(
    () =>
      [...events]
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
        .slice(0, 10),
    [events],
  );

  return (
    <main className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader
        title="Live View"
        description="A camera layout preview using sample UI overlays. No live streams or AI detection."
        actions={
          <>
            <ToggleGroup
              aria-label="Camera layout"
              onValueChange={(value) => {
                if (value === "single" || value === "grid") setViewMode(value);
              }}
              type="single"
              value={viewMode}
              variant="outline"
            >
              <ToggleGroupItem aria-label="Single camera view" value="single">Single</ToggleGroupItem>
              <ToggleGroupItem aria-label="2 by 2 camera grid" value="grid">2 × 2</ToggleGroupItem>
            </ToggleGroup>
            <Button
              aria-label={activityPanelOpen ? "Collapse activity panel" : "Expand activity panel"}
              onClick={() => setActivityPanelOpen((open) => !open)}
              size="icon"
              title={activityPanelOpen ? "Collapse activity panel" : "Expand activity panel"}
              variant="outline"
            >
              {activityPanelOpen ? <ChevronRight /> : <ChevronLeft />}
            </Button>
          </>
        }
      />
      <DemoBanner />

      <div className={cn("grid min-w-0 gap-4", activityPanelOpen && "lg:grid-cols-[minmax(0,1fr)_20rem]")}>
        <section aria-label="Camera previews" className="min-w-0">
          {viewMode === "single" && (
            <div className="mb-4 max-w-sm">
              <Select onValueChange={setSelectedCameraCode} value={selectedCameraCode}>
                <SelectTrigger aria-label="Choose camera" className="w-full">
                  <SelectValue placeholder="Select a camera" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {cameras.map((camera) => (
                      <SelectItem key={camera.code} value={camera.code}>{camera.code} · {camera.name}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          )}
          {visibleCameras.length ? (
            <div className={cn("grid gap-4", viewMode === "grid" && "md:grid-cols-2")}>
              {visibleCameras.map((camera) => <CameraTile camera={camera} key={camera.code} />)}
            </div>
          ) : (
            <EmptyState
              description="There are no sample cameras to display."
              icon={VideoOff}
              title="No cameras available"
            />
          )}
        </section>

        {activityPanelOpen && <ActivityPanel alerts={openAlerts} events={latestEvents} />}
      </div>
    </main>
  );
}
