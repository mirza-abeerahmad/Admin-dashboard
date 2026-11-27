"use client";

import { useState, type FormEvent, type MouseEvent } from "react";

import Link from "next/link";
import { Trash2, Undo2, X } from "lucide-react";
import { toast } from "sonner";

import {
  CameraPlaceholder,
  DemoBanner,
  EmptyState,
  PageHeader,
} from "@/components/neurosight/foundation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Camera, Zone, ZonePoint, ZoneType } from "@/data/mock";

const zoneTypeLabels: Record<ZoneType, string> = {
  restricted: "Restricted",
  counter: "Counter",
  entrance: "Entrance",
};

function isZoneType(value: string): value is ZoneType {
  return value === "restricted" || value === "counter" || value === "entrance";
}

function ZoneCanvas({
  camera,
  points,
  isClosed,
  onAddPoint,
}: {
  camera?: Camera;
  points: ZonePoint[];
  isClosed: boolean;
  onAddPoint: (point: ZonePoint) => void;
}) {
  function addCanvasPoint(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0) {
      onAddPoint({ x: 50, y: 50 });
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100));
    onAddPoint({ x, y });
  }

  const svgPoints = points.map((point) => `${point.x * 10},${point.y * 5.62}`).join(" ");

  return (
    <div
      aria-label={camera ? `Preview placeholder for ${camera.name}` : "Camera preview placeholder"}
      className="bg-muted relative aspect-video overflow-hidden rounded-lg border"
      role="group"
    >
      <CameraPlaceholder
        className="absolute inset-0 h-full w-full aspect-auto rounded-none border-0"
        offline={camera?.streamStatus === "offline"}
      />
      {camera && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:2rem_2rem]"
          />
          <button
            aria-label="Add a polygon point to the camera preview. Keyboard activation adds a point at the center."
            className="absolute inset-0 w-full cursor-crosshair touch-none rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default"
            disabled={isClosed}
            onClick={addCanvasPoint}
            type="button"
          >
            <span className="sr-only">Click or tap to place polygon points.</span>
          </button>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full text-primary"
            preserveAspectRatio="none"
            viewBox="0 0 1000 562"
          >
            {points.length >= 2 &&
              (isClosed ? (
                <polygon
                  fill="currentColor"
                  fillOpacity="0.15"
                  points={svgPoints}
                  stroke="currentColor"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
              ) : (
                <polyline
                  fill="none"
                  points={svgPoints}
                  stroke="currentColor"
                  strokeDasharray="10 8"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            {points.map((point, index) => (
              <circle
                className="fill-primary stroke-background"
                cx={point.x * 10}
                cy={point.y * 5.62}
                key={`${point.x}-${point.y}-${index}`}
                r="7"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </>
      )}
    </div>
  );
}

function DeleteZoneDialog({ zone, onDelete }: { zone: Zone; onDelete: (zoneId: string) => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button aria-label={`Delete ${zone.name}`} size="icon-sm" variant="ghost">
          <Trash2 aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this zone?</AlertDialogTitle>
          <AlertDialogDescription>
            &quot;{zone.name}&quot; will be removed from this prototype view only.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => onDelete(zone.id)} variant="destructive">
            Delete zone
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ZonesPage({
  initialCameras,
  initialZones,
}: {
  initialCameras: Camera[];
  initialZones: Zone[];
}) {
  const cameras = initialCameras;
  const [zones, setZones] = useState(initialZones);
  const [selectedCameraCode, setSelectedCameraCode] = useState(initialCameras[0]?.code ?? "");
  const [points, setPoints] = useState<ZonePoint[]>([]);
  const [isClosed, setIsClosed] = useState(false);
  const [name, setName] = useState("");
  const [zoneType, setZoneType] = useState<ZoneType>("restricted");
  const [errors, setErrors] = useState<{ camera?: string; name?: string; polygon?: string }>({});
  const [nextLocalId, setNextLocalId] = useState(initialZones.length + 1);
  const selectedCamera = cameras.find((camera) => camera.code === selectedCameraCode);
  const visibleZones = zones.filter((zone) => zone.cameraCode === selectedCameraCode);

  function addPoint(point: ZonePoint) {
    setPoints((current) => [...current, point]);
    setErrors((current) => ({ ...current, polygon: undefined }));
  }

  function undoPoint() {
    if (isClosed) {
      setIsClosed(false);
      return;
    }

    setPoints((current) => current.slice(0, -1));
  }

  function clearPoints() {
    setPoints([]);
    setIsClosed(false);
    setErrors((current) => ({ ...current, polygon: undefined }));
  }

  function changeCamera(cameraCode: string) {
    if (points.length > 0) {
      toast("Prototype: draft points cleared for the new camera.");
    }

    setSelectedCameraCode(cameraCode);
    clearPoints();
  }

  function saveZone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};

    if (!selectedCameraCode) {
      nextErrors.camera = "Choose a camera.";
    }
    if (!name.trim()) {
      nextErrors.name = "Enter a name for this zone.";
    }
    if (points.length < 3 || !isClosed) {
      nextErrors.polygon = "Add at least three points and close the shape.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const newZone: Zone = {
      id: `ZON-LOCAL-${String(nextLocalId).padStart(3, "0")}`,
      name: name.trim(),
      type: zoneType,
      cameraCode: selectedCameraCode,
      polygon: points,
    };
    setZones((current) => [...current, newZone]);
    setNextLocalId((current) => current + 1);
    toast.success("Prototype: zone added to this view.");
    setName("");
    clearPoints();
  }

  function deleteZone(zoneId: string) {
    setZones((current) => current.filter((zone) => zone.id !== zoneId));
    toast("Prototype: zone removed from this view.");
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/rules">Back to rules</Link>
          </Button>
        }
        description="Draw sample zones on a camera preview placeholder. Nothing is sent to or saved by a service."
        title="Zones"
      />
      <DemoBanner />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(20rem,0.75fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Draw a zone</CardTitle>
            <CardDescription>
              Click or tap the preview to place points. Add at least three points, then close the shape. Keyboard users
              can focus the canvas and press Enter to add a center point.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-5" noValidate onSubmit={saveZone}>
              <Field data-invalid={Boolean(errors.camera)}>
                <FieldLabel htmlFor="zone-camera">Camera</FieldLabel>
                <Select
                  onValueChange={changeCamera}
                  value={selectedCameraCode}
                >
                  <SelectTrigger aria-invalid={Boolean(errors.camera)} className="w-full" id="zone-camera">
                    <SelectValue placeholder="Choose a camera" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {cameras.map((camera) => (
                        <SelectItem key={camera.code} value={camera.code}>
                          {camera.name} ({camera.code})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.camera && <FieldDescription>{errors.camera}</FieldDescription>}
              </Field>

              <ZoneCanvas
                camera={selectedCamera}
                isClosed={isClosed}
                onAddPoint={addPoint}
                points={points}
              />
              <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-muted-foreground text-sm">
                  {points.length} point{points.length === 1 ? "" : "s"}
                  {isClosed ? " - shape closed" : " - shape open"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={points.length === 0}
                    onClick={undoPoint}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Undo2 aria-hidden="true" data-icon="inline-start" />
                    {isClosed ? "Reopen shape" : "Undo"}
                  </Button>
                  <Button
                    disabled={points.length === 0}
                    onClick={clearPoints}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <X aria-hidden="true" data-icon="inline-start" />
                    Clear
                  </Button>
                  <Button
                    disabled={points.length < 3 || isClosed}
                    onClick={() => setIsClosed(true)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Close shape
                  </Button>
                </div>
              </div>
              {errors.polygon && <FieldDescription className="text-destructive">{errors.polygon}</FieldDescription>}

              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="zone-name">Zone name</FieldLabel>
                  <Input
                    aria-invalid={Boolean(errors.name)}
                    id="zone-name"
                    onChange={(event) => {
                      setName(event.target.value);
                      setErrors((current) => ({ ...current, name: undefined }));
                    }}
                    placeholder="e.g. Front counter"
                    value={name}
                  />
                  {errors.name && <FieldDescription>{errors.name}</FieldDescription>}
                </Field>
                <Field>
                  <FieldLabel htmlFor="zone-type">Zone type</FieldLabel>
                  <Select
                    onValueChange={(value) => {
                      if (isZoneType(value)) {
                        setZoneType(value);
                      }
                    }}
                    value={zoneType}
                  >
                    <SelectTrigger className="w-full" id="zone-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(zoneTypeLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>

              <div className="flex justify-end">
                <Button type="submit">Save zone</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Zones for this camera</CardTitle>
            <CardDescription>
              {selectedCamera ? `${selectedCamera.name} · ${visibleZones.length} sample zones` : "Select a camera to view zones."}
            </CardDescription>
            <CardAction>
              <Badge variant="outline">{visibleZones.length}</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-3">
            {visibleZones.length > 0 ? (
              visibleZones.map((zone) => (
                <div className="flex items-start justify-between gap-3 rounded-lg border p-3" key={zone.id}>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{zone.name}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {zone.id} · {cameras.find((camera) => camera.code === zone.cameraCode)?.code ?? zone.cameraCode}
                      {zone.polygon ? ` · ${zone.polygon.length} points` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="secondary">{zoneTypeLabels[zone.type]}</Badge>
                    <DeleteZoneDialog onDelete={deleteZone} zone={zone} />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                className="min-h-48"
                description="Choose a camera and draw a polygon to add its first zone."
                title="No zones for this camera"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
