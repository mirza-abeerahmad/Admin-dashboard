"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";

import Link from "next/link";
import {
  AlertTriangle,
  Clock3,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "cn";

import {
  CameraPlaceholder,
  DemoBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/neurosight/foundation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  alerts,
  cameraAccessAssignments,
  connectionHealth,
  events,
  livenessChecks,
  mockUsers,
  rules,
  zones,
  type Camera,
  type DashboardUser,
  type UserRole,
} from "@/data/mock";

const roleLabels: Record<UserRole, string> = {
  owner: "Owner",
  viewer: "Viewer",
  "staff-agent": "Staff agent",
};

function EditCameraDialog({ camera }: { camera: Camera }) {
  const [open, setOpen] = useState(false);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpen(false);
    toast("Prototype: changes are not saved.");
  }

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Pencil aria-hidden="true" data-icon="inline-start" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit camera</DialogTitle>
          <DialogDescription>
            Sample camera settings only. Changes will not be saved.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={handleSave}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor={`camera-name-${camera.code}`}>Camera name</FieldLabel>
              <Input defaultValue={camera.name} id={`camera-name-${camera.code}`} />
            </Field>
            <Field>
              <FieldLabel htmlFor={`camera-location-${camera.code}`}>Location</FieldLabel>
              <Input defaultValue={camera.location} id={`camera-location-${camera.code}`} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CameraPreview({ camera }: { camera: Camera }) {
  return (
    <div className="relative overflow-hidden rounded-xl border">
      <CameraPlaceholder
        className="rounded-none border-0"
        offline={camera.streamStatus === "offline"}
      />
      <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
        <StatusBadge status={camera.streamStatus === "live" ? "connected" : "offline"}>
          {camera.streamStatus === "live" ? "Connected" : "Offline"}
        </StatusBadge>
        <div className="flex flex-wrap justify-end gap-2">
          <Badge variant="secondary">{camera.fps} FPS</Badge>
          <Badge variant="secondary">{camera.resolution}</Badge>
        </div>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-[22%] top-[25%] h-[45%] w-[22%] rounded-sm",
          "border-2 border-primary/80",
        )}
      >
        <span
          className={cn(
            "absolute -top-6 left-0 rounded-t-sm bg-primary px-1.5 py-0.5 text-[10px]",
            "text-primary-foreground",
          )}
        >
          Person · 0.96
        </span>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-[18%] top-[34%] h-[36%] w-[18%] rounded-sm",
          "border-2 border-amber-500/80",
        )}
      />
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <Badge className="bg-background/80 backdrop-blur" variant="secondary">
          Sample detection overlay
        </Badge>
        <span className="text-muted-foreground rounded-md bg-background/80 px-2 py-1 text-xs backdrop-blur">
          Preview not connected
        </span>
      </div>
    </div>
  );
}

function CameraDetails({ camera }: { camera: Camera }) {
  const streamScheme = camera.streamUrl.split("://")[0];
  const maskedStreamUrl = streamScheme ? `${streamScheme}://***` : "Not configured";
  const details = [
    { label: "Protocol", value: camera.protocol },
    { label: "Stream URL", value: maskedStreamUrl },
    { label: "Location", value: camera.location },
    { label: "Resolution", value: camera.resolution },
    { label: "Target FPS", value: `${camera.targetFps} FPS` },
    { label: "Uptime", value: camera.uptime },
    { label: "Last reconnect", value: camera.lastReconnect },
    { label: "Last seen", value: camera.lastSeen },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Camera details</CardTitle>
        <CardDescription>Sample connection information</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {details.map(({ label, value }) => (
            <div className="flex min-w-0 flex-col gap-1" key={label}>
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="truncate text-sm font-medium" title={value}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function ConnectionTimeline({ camera }: { camera: Camera }) {
  const points = connectionHealth.filter((point) => point.cameraCode === camera.code);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connection health</CardTitle>
        <CardDescription>Sample connection checks from the last two hours</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div
          aria-label="Connection health timeline"
          className="flex gap-1"
          role="img"
        >
          {points.map((point) => (
            <span
              aria-hidden="true"
              className={`h-7 flex-1 rounded-sm ${
                point.status === "online" ? "bg-primary/80" : "bg-destructive/80"
              }`}
              key={point.id}
              title={`${point.time} · ${point.note}`}
            />
          ))}
        </div>
        <div className="text-muted-foreground flex justify-between text-xs">
          <span>{points[0]?.time}</span>
          <span>{points[points.length - 1]?.time}</span>
        </div>
        <div className="flex flex-wrap gap-4 text-xs">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
            Connected
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-destructive" />
            Interrupted
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function OverviewTab({ camera }: { camera: Camera }) {
  const cameraEvents = events.filter((event) => event.cameraCode === camera.code).slice(0, 6);
  const activeAlerts = alerts.filter(
    (alert) => alert.cameraCode === camera.code && alert.status === "open",
  );

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Recent events</CardTitle>
          <CardDescription>Latest sample activity from this camera</CardDescription>
        </CardHeader>
        <CardContent>
          {cameraEvents.length > 0 ? (
            <div className="divide-y">
              {cameraEvents.map((event) => (
                <div className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0" key={event.id}>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{event.activity}</p>
                    <p className="text-muted-foreground mt-1 text-xs">{event.classification}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-muted-foreground flex items-center gap-1 text-xs">
                      <Clock3 aria-hidden="true" className="size-3.5" />
                      {event.time}
                    </span>
                    <StatusBadge status={event.status === "review" ? "review" : "info"}>
                      {event.status === "review" ? "Review" : "Logged"}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              className="min-h-40"
              description="No sample events are available for this camera."
              title="No recent events"
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active alerts</CardTitle>
          <CardDescription>Open sample alerts associated with this camera</CardDescription>
        </CardHeader>
        <CardContent>
          {activeAlerts.length > 0 ? (
            <div className="grid gap-3">
              {activeAlerts.map((alert) => (
                <div className="flex items-start justify-between gap-3 rounded-lg border p-3" key={alert.id}>
                  <div className="min-w-0">
                    <p className="font-medium capitalize">{alert.type}</p>
                    <p className="text-muted-foreground mt-1 text-sm">{alert.summary}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <StatusBadge status={alert.severity}>{alert.severity}</StatusBadge>
                    <span className="text-muted-foreground text-xs">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              className="min-h-40"
              description="There are no open sample alerts for this camera."
              title="No active alerts"
            />
          )}
        </CardContent>
      </Card>

      <div className="xl:col-span-2">
        <ConnectionTimeline camera={camera} />
      </div>
    </div>
  );
}

function LivenessTab({ camera }: { camera: Camera }) {
  const checks = livenessChecks
    .filter((check) => check.cameraCode === camera.code)
    .slice(0, 10);
  const spoofAttempts = checks.filter((check) => check.result !== "Real").length;
  const livenessLabel =
    camera.liveness.status === "pass"
      ? "Real face"
      : camera.liveness.status === "spoof-attempt"
        ? "Spoof attempt"
        : "Not checked";
  const livenessBadgeStatus =
    camera.liveness.status === "pass"
      ? "connected"
      : camera.liveness.status === "spoof-attempt"
        ? "critical"
        : "info";

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Current sample status</CardDescription>
            <CardAction>
              <StatusBadge status={livenessBadgeStatus}>{livenessLabel}</StatusBadge>
            </CardAction>
            <CardTitle className="text-3xl tabular-nums">{camera.liveness.score}%</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Progress aria-label="Liveness score" value={camera.liveness.score} />
            <p className="text-muted-foreground text-xs">Liveness score</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Spoof attempts today</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{spoofAttempts}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Sample checks flagged for manual review
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent liveness checks</CardTitle>
          <CardDescription>Last 10 sample checks for this camera</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {checks.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Person</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {checks.map((check) => (
                  <TableRow key={check.id}>
                    <TableCell>{check.time}</TableCell>
                    <TableCell>{check.personLabel}</TableCell>
                    <TableCell>{check.score}%</TableCell>
                    <TableCell>
                      <StatusBadge status={check.result === "Real" ? "connected" : "critical"}>
                        {check.result}
                      </StatusBadge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              className="min-h-40"
              description="No liveness sample checks are available."
              title="No checks yet"
            />
          )}
        </CardContent>
      </Card>

      <Alert role="note">
        <ShieldCheck aria-hidden="true" />
        <AlertTitle>What is a liveness check?</AlertTitle>
        <AlertDescription>
          A liveness check is a sample signal intended to distinguish a live face from a presentation such as a printed
          photo or screen replay. This prototype does not run an AI service.
        </AlertDescription>
      </Alert>
    </div>
  );
}

function ZonesAndRulesTab({ camera }: { camera: Camera }) {
  const cameraZones = zones.filter((zone) => zone.cameraCode === camera.code);
  const cameraRules = rules.filter((rule) => rule.cameraCodes.includes(camera.code));

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Assigned zones</CardTitle>
          <CardDescription>Sample zones associated with this camera</CardDescription>
          <CardAction>
            <Button asChild size="sm" variant="outline">
              <Link href="/rules/zones">View zones</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-3">
          {cameraZones.length > 0 ? (
            cameraZones.map((zone) => (
              <div className="flex items-center justify-between gap-3 rounded-lg border p-3" key={zone.id}>
                <div className="min-w-0">
                  <p className="truncate font-medium">{zone.name}</p>
                  <p className="text-muted-foreground mt-1 text-xs">{zone.id}</p>
                </div>
                <Badge className="capitalize" variant="secondary">
                  {zone.type}
                </Badge>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-sm">No sample zones are assigned.</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Assigned rules</CardTitle>
          <CardDescription>Sample rules that include this camera</CardDescription>
          <CardAction>
            <Button asChild size="sm" variant="outline">
              <Link href="/rules">View rules</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-3">
          {cameraRules.length > 0 ? (
            cameraRules.map((rule) => (
              <div className="flex items-center justify-between gap-3 rounded-lg border p-3" key={rule.id}>
                <div className="min-w-0">
                  <p className="truncate font-medium">{rule.name}</p>
                  <p className="text-muted-foreground mt-1 text-xs">{rule.profile}</p>
                </div>
                <StatusBadge status={rule.enabled ? "connected" : "info"}>
                  {rule.enabled ? "Enabled" : "Paused"}
                </StatusBadge>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-sm">No sample rules are assigned.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AccessTab({
  camera,
  userIds,
  onUserIdsChange,
}: {
  camera: Camera;
  userIds: string[];
  onUserIdsChange: Dispatch<SetStateAction<string[]>>;
}) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const availableUsers = mockUsers.filter(
    (user) => user.status === "active" && !userIds.includes(user.id),
  );
  const assignedUsers = userIds
    .map((userId) => mockUsers.find((user) => user.id === userId))
    .filter((user): user is DashboardUser => user !== undefined);

  function addUser() {
    if (!selectedUserId || userIds.includes(selectedUserId)) {
      return;
    }

    onUserIdsChange((currentUserIds) => [...currentUserIds, selectedUserId]);
    setSelectedUserId("");
  }

  function removeUser(userId: string) {
    onUserIdsChange((currentUserIds) => currentUserIds.filter((currentUserId) => currentUserId !== userId));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Camera access</CardTitle>
        <CardDescription>Users and roles who can view this camera</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <Field>
            <FieldLabel htmlFor={`camera-access-${camera.code}`}>Add a user</FieldLabel>
            <Select onValueChange={(value) => value && setSelectedUserId(value)} value={selectedUserId || undefined}>
              <SelectTrigger
                className="w-full"
                disabled={availableUsers.length === 0}
                id={`camera-access-${camera.code}`}
              >
                <SelectValue placeholder="Choose an active user" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {availableUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} · {roleLabels[user.role]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {availableUsers.length === 0 && (
              <FieldDescription>All active sample users already have access.</FieldDescription>
            )}
          </Field>
          <Button disabled={!selectedUserId} onClick={addUser} type="button">
            <Plus aria-hidden="true" data-icon="inline-start" />
            Add access
          </Button>
        </div>

        {assignedUsers.length > 0 ? (
          <ul className="grid gap-2">
            {assignedUsers.map((user) => (
              <li className="flex items-center justify-between gap-3 rounded-lg border p-3" key={user.id}>
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "bg-muted text-muted-foreground flex size-9 shrink-0 items-center",
                      "justify-center rounded-full",
                    )}
                  >
                    <UserRound aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.name}</p>
                    <p className="text-muted-foreground truncate text-xs">{user.email}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="secondary">{roleLabels[user.role]}</Badge>
                  <Button
                    aria-label={`Remove ${user.name} from camera access`}
                    onClick={() => removeUser(user.id)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            className="min-h-40"
            description="Add an active sample user to grant local access in this view."
            title="No users assigned"
          />
        )}

        <p className="text-muted-foreground text-xs">
          Access changes are local to this view and are not saved.
        </p>
      </CardContent>
    </Card>
  );
}

export function CameraDetailView({ camera }: { camera: Camera }) {
  const [accessUserIds, setAccessUserIds] = useState(() =>
    cameraAccessAssignments
      .filter((assignment) => assignment.cameraCode === camera.code)
      .map((assignment) => assignment.userId),
  );

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/cameras">Cameras</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{camera.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageHeader
        actions={
          <>
            <StatusBadge status={camera.status} />
            <Button onClick={() => toast("Prototype: stream restart is not connected.")} variant="outline">
              <RefreshCw aria-hidden="true" data-icon="inline-start" />
              Restart stream
            </Button>
            <EditCameraDialog camera={camera} />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <AlertTriangle aria-hidden="true" data-icon="inline-start" />
                  Disable
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Disable {camera.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This is a prototype action. The sample camera status will not change.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => toast("Prototype: camera settings are not connected.")}
                    variant="destructive"
                  >
                    Disable camera
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        }
        description={`${camera.code} · ${camera.location}`}
        eyebrow="Camera details"
        title={camera.name}
      />
      <DemoBanner />

      <section
        aria-label="Camera preview and connection details"
        className={cn("grid gap-4", "lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]")}
      >
        <CameraPreview camera={camera} />
        <CameraDetails camera={camera} />
      </section>

      <Tabs className="gap-4" defaultValue="overview">
        <TabsList className="h-auto w-full flex-wrap justify-start sm:w-fit">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="liveness">Liveness Check</TabsTrigger>
          <TabsTrigger value="zones-rules">Zones and Rules</TabsTrigger>
          <TabsTrigger value="access">Access</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <OverviewTab camera={camera} />
        </TabsContent>
        <TabsContent value="liveness">
          <LivenessTab camera={camera} />
        </TabsContent>
        <TabsContent value="zones-rules">
          <ZonesAndRulesTab camera={camera} />
        </TabsContent>
        <TabsContent value="access">
          <AccessTab camera={camera} onUserIdsChange={setAccessUserIds} userIds={accessUserIds} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
