"use client";

import { useMemo, useState, type FormEvent } from "react";

import Link from "next/link";
import { Activity, AlertTriangle, Camera, Clock3, MapPin, Plus, Search, Wifi, WifiOff } from "lucide-react";
import { toast } from "sonner";

import {
  CameraPlaceholder,
  DemoBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/neurosight/foundation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { alerts, cameras, type CameraProtocol } from "@/data/mock";

type CameraFilter = "all" | "live" | "offline";

function isCameraProtocol(value: string): value is CameraProtocol {
  return value === "IP" || value === "RTSP" || value === "USB";
}

function AddCameraDialog() {
  const [open, setOpen] = useState(false);
  const [protocol, setProtocol] = useState<CameraProtocol>("RTSP");

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpen(false);
    toast("Prototype: not connected.");
  }

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden="true" data-icon="inline-start" />
          Add camera
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add camera</DialogTitle>
          <DialogDescription>
            Configure a sample connection. Saving is disabled in this prototype.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={handleSave}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="camera-name">Camera name</FieldLabel>
              <Input
                autoComplete="off"
                id="camera-name"
                name="cameraName"
                placeholder="e.g. Front entrance"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="camera-location">Location</FieldLabel>
              <Input
                autoComplete="off"
                id="camera-location"
                name="location"
                placeholder="e.g. Main entrance"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="camera-protocol">Protocol</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (value && isCameraProtocol(value)) {
                    setProtocol(value);
                  }
                }}
                value={protocol}
              >
                <SelectTrigger className="w-full" id="camera-protocol">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="IP">IP camera</SelectItem>
                    <SelectItem value="RTSP">RTSP stream</SelectItem>
                    <SelectItem value="USB">USB camera</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor={protocol === "USB" ? "camera-usb-index" : "camera-stream-url"}>
                {protocol === "USB" ? "USB index" : "Stream URL"}
              </FieldLabel>
              <Input
                autoComplete="off"
                id={protocol === "USB" ? "camera-usb-index" : "camera-stream-url"}
                name={protocol === "USB" ? "usbIndex" : "streamUrl"}
                placeholder={protocol === "USB" ? "0" : "rtsp://192.168.1.10:554/stream"}
                type={protocol === "USB" ? "number" : "text"}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save camera</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SummaryCards() {
  const liveCount = cameras.filter((camera) => camera.streamStatus === "live").length;
  const offlineCount = cameras.filter((camera) => camera.streamStatus === "offline").length;
  const attentionCount = cameras.filter((camera) => camera.status === "attention").length;
  const livenessAlertCount = alerts.filter((alert) => alert.type === "spoof attempt").length;
  const summary = [
    {
      label: "Live cameras",
      value: `${liveCount} / ${cameras.length}`,
      detail: "Streams available",
      icon: Wifi,
    },
    {
      label: "Offline",
      value: String(offlineCount).padStart(2, "0"),
      detail: "No stream detected",
      icon: WifiOff,
    },
    {
      label: "Needs attention",
      value: String(attentionCount).padStart(2, "0"),
      detail: "Review camera health",
      icon: AlertTriangle,
    },
    {
      label: "Liveness alerts today",
      value: String(livenessAlertCount).padStart(2, "0"),
      detail: "Sample spoof attempts",
      icon: Activity,
    },
  ];

  return (
    <section aria-label="Camera summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {summary.map(({ detail, icon: Icon, label, value }) => (
        <Card className="gap-3" key={label} size="sm">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            <CardAction>
              <span className="bg-muted text-muted-foreground flex size-8 items-center justify-center rounded-lg">
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent className="flex items-end justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums">{value}</span>
            <span className="text-muted-foreground text-xs">{detail}</span>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function LivenessBadge({ status }: { status: (typeof cameras)[number]["liveness"]["status"] }) {
  if (status === "spoof-attempt") {
    return <StatusBadge status="critical">Spoof attempt</StatusBadge>;
  }
  if (status === "not-checked") {
    return <StatusBadge status="info">Not checked</StatusBadge>;
  }
  return <StatusBadge status="connected">Pass</StatusBadge>;
}

function CameraCard({ camera }: { camera: (typeof cameras)[number] }) {
  return (
    <Link
      aria-label={`View ${camera.name} camera details`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href={`/cameras/${camera.code}`}
    >
      <Card className="h-full gap-0 overflow-hidden transition-[transform,box-shadow] group-hover:-translate-y-0.5 group-hover:ring-foreground/20">
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{camera.name}</CardTitle>
            <CardDescription className="mt-1">{camera.code}</CardDescription>
          </div>
          <StatusBadge status={camera.status} />
        </CardHeader>
        <CardContent className="grid gap-4">
          <CameraPlaceholder offline={camera.streamStatus === "offline"} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-sm">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{camera.location}</span>
            </span>
            <LivenessBadge status={camera.liveness.status} />
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-3 xl:grid-cols-4">
            <CameraDetail label="Protocol" value={camera.protocol} />
            <CameraDetail label="FPS" value={String(camera.fps)} />
            <CameraDetail label="Resolution" value={camera.resolution} />
            <CameraDetail label="Last seen" value={camera.lastSeen} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function CameraDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 truncate text-sm font-medium tabular-nums">{value}</p>
    </div>
  );
}

export function CamerasPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CameraFilter>("all");
  const filteredCameras = useMemo(() => {
    const query = search.trim().toLowerCase();

    return cameras.filter((camera) => {
      const matchesSearch = `${camera.name} ${camera.code} ${camera.location} ${camera.protocol}`
        .toLowerCase()
        .includes(query);
      const matchesFilter =
        filter === "all" ||
        (filter === "live" && camera.streamStatus === "live") ||
        (filter === "offline" && camera.streamStatus === "offline");

      return matchesSearch && matchesFilter;
    });
  }, [filter, search]);

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={<AddCameraDialog />}
        description="Monitor camera health, stream details, and liveness checks."
        title="Cameras"
      />

      <DemoBanner />

      <Alert className="border-primary/20 bg-primary/5" role="note">
        <Camera aria-hidden="true" />
        <AlertTitle>Camera capacity</AlertTitle>
        <AlertDescription>Up to 4 cameras are supported in this prototype.</AlertDescription>
      </Alert>

      <SummaryCards />

      <section aria-label="Camera list" className="grid gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <InputGroup className="sm:max-w-sm">
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search cameras"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search cameras..."
              type="search"
              value={search}
            />
          </InputGroup>
          <ToggleGroup
            aria-label="Filter cameras by status"
            className="w-full justify-start sm:w-fit"
            onValueChange={(value) => {
              if (value === "all" || value === "live" || value === "offline") {
                setFilter(value);
              }
            }}
            size="sm"
            spacing={0}
            type="single"
            value={filter}
            variant="outline"
          >
            <ToggleGroupItem aria-label="Show all cameras" value="all">
              All
            </ToggleGroupItem>
            <ToggleGroupItem aria-label="Show live cameras" value="live">
              Live
            </ToggleGroupItem>
            <ToggleGroupItem aria-label="Show offline cameras" value="offline">
              Offline
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {filteredCameras.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCameras.map((camera) => (
              <CameraCard camera={camera} key={camera.code} />
            ))}
          </div>
        ) : (
          <EmptyState
            description="Try a different search or status filter to find a camera."
            icon={Camera}
            title="No cameras match"
          />
        )}
      </section>
    </main>
  );
}

export function CamerasLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading cameras"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <Skeleton className="h-16" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton className="h-24" key={index} />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton className="h-80" key={index} />
        ))}
      </div>
    </main>
  );
}
