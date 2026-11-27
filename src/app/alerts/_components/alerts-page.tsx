"use client";

import { useMemo, useState, type KeyboardEvent } from "react";

import {
  BellRing,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  LayoutDashboard,
  Mail,
  MessageCircle,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { CameraPlaceholder, DemoBanner, EmptyState, PageHeader, StatusBadge } from "@/components/neurosight/foundation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Alert, AlertChannel, AlertDeliveryStatus, AlertSeverity, AlertStatus, Camera } from "@/data/mock";

type SeverityFilter = "all" | AlertSeverity;
type StatusFilter = "all" | AlertStatus;
type AlertTypeFilter = "all" | Alert["type"];

const alertTypes: Alert["type"][] = [
  "restricted zone",
  "loitering",
  "unknown face",
  "spoof attempt",
  "camera offline",
];
const deliveryChannels: { id: AlertChannel; label: string; Icon: typeof MessageCircle }[] = [
  { id: "telegram", label: "Telegram", Icon: MessageCircle },
  { id: "email", label: "Email", Icon: Mail },
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
];

function isSeverityFilter(value: string): value is SeverityFilter {
  return value === "all" || value === "critical" || value === "review" || value === "info";
}

function isStatusFilter(value: string): value is StatusFilter {
  return value === "all" || value === "open" || value === "acknowledged" || value === "false-alarm";
}

function isAlertTypeFilter(value: string): value is AlertTypeFilter {
  return value === "all" || alertTypes.some((type) => type === value);
}

function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  return <StatusBadge status={severity}>{severity === "review" ? "Review" : severity}</StatusBadge>;
}

function AlertStatusBadge({ status }: { status: AlertStatus }) {
  if (status === "open") return <Badge variant="outline">Open</Badge>;
  if (status === "false-alarm") return <Badge variant="secondary">False alarm</Badge>;
  return <StatusBadge status="info">Reviewed</StatusBadge>;
}

function DeliveryMark({ status, label }: { status: AlertDeliveryStatus; label: string }) {
  const Icon = status === "sent" ? CheckCircle2 : XCircle;
  return (
    <span
      aria-label={`${label}: ${status}`}
      className={status === "sent" ? "text-primary" : "text-destructive"}
      title={`${label}: ${status}`}
    >
      <Icon aria-hidden="true" className="size-4" />
    </span>
  );
}

function AlertTimeline({ alert }: { alert: Alert }) {
  const entries = [
    { title: "Detected", time: alert.time, complete: true, Icon: CircleAlert },
    { title: "Alert sent", time: alert.sentAt, complete: true, Icon: BellRing },
    {
      title: "Reviewed",
      time: alert.reviewedAt ?? "Awaiting review",
      complete: alert.reviewedAt !== null,
      Icon: Check,
    },
  ];

  return (
    <ol className="grid gap-0">
      {entries.map(({ title, time, complete, Icon }, index) => (
        <li className="flex gap-3" key={title}>
          <div className="flex flex-col items-center">
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${
                complete ? "border-primary/30 bg-primary/10 text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon aria-hidden="true" className="size-3.5" />
            </span>
            {index < entries.length - 1 && <span aria-hidden="true" className="my-1 min-h-6 w-px bg-border" />}
          </div>
          <div className="flex min-w-0 flex-1 items-start justify-between gap-3 pb-4">
            <span className="text-sm font-medium">{title}</span>
            <span className="text-muted-foreground text-xs">{time}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

function DeliveryChannels({ alert }: { alert: Alert }) {
  return (
    <div className="grid gap-3">
      {deliveryChannels.map(({ id, label, Icon }) => (
        <div className="flex items-center justify-between gap-3" key={id}>
          <span className="flex items-center gap-2 text-sm">
            <Icon aria-hidden="true" className="text-muted-foreground size-4" />
            {label}
          </span>
          <span className="flex items-center gap-2 text-xs capitalize">
            <DeliveryMark label={label} status={alert.delivery[id]} />
            {alert.delivery[id]}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AlertsPage({ alerts, cameras }: { alerts: Alert[]; cameras: Camera[] }) {
  const [localAlerts, setLocalAlerts] = useState(alerts);
  const [severity, setSeverity] = useState<SeverityFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<AlertTypeFilter>("all");
  const [cameraFilter, setCameraFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string[]>>({});
  const [noteDraft, setNoteDraft] = useState("");

  const filteredAlerts = useMemo(
    () =>
      localAlerts.filter(
        (alert) =>
          (severity === "all" || alert.severity === severity) &&
          (statusFilter === "all" || alert.status === statusFilter) &&
          (typeFilter === "all" || alert.type === typeFilter) &&
          (cameraFilter === "all" || alert.cameraCode === cameraFilter),
      ),
    [cameraFilter, localAlerts, severity, statusFilter, typeFilter],
  );
  const selectedAlert = localAlerts.find((alert) => alert.id === selectedAlertId) ?? null;
  const selectedCamera = cameras.find((camera) => camera.code === selectedAlert?.cameraCode);
  const sampleDate = localAlerts[0]?.date;
  const openAlerts = localAlerts.filter((alert) => alert.status === "open");
  const todayReviewedCount = localAlerts.filter(
    (alert) => alert.date === sampleDate && alert.status !== "open",
  ).length;
  const falseAlarmCount = localAlerts.filter((alert) => alert.status === "false-alarm").length;
  const visibleOpenIds = filteredAlerts.filter((alert) => alert.status === "open").map((alert) => alert.id);
  const selectedVisibleOpenCount = visibleOpenIds.filter((id) => selectedIds.includes(id)).length;
  const allVisibleOpenSelected = visibleOpenIds.length > 0 && selectedVisibleOpenCount === visibleOpenIds.length;
  const selectedOpenCount = selectedIds.filter((id) => openAlerts.some((alert) => alert.id === id)).length;

  function updateAlertStatus(alertId: string, status: Exclude<AlertStatus, "open">) {
    setLocalAlerts((current) =>
      current.map((alert) =>
        alert.id === alertId
          ? { ...alert, status, reviewedAt: alert.reviewedAt ?? "Just now" }
          : alert,
      ),
    );
    setSelectedIds((current) => current.filter((id) => id !== alertId));
    toast(status === "false-alarm" ? "Alert marked as a false alarm in this view." : "Alert acknowledged in this view.");
  }

  function acknowledgeSelected() {
    const idsToAcknowledge = new Set(
      selectedIds.filter((id) => openAlerts.some((alert) => alert.id === id)),
    );
    if (idsToAcknowledge.size === 0) return;

    setLocalAlerts((current) =>
      current.map((alert) =>
        idsToAcknowledge.has(alert.id)
          ? { ...alert, status: "acknowledged", reviewedAt: alert.reviewedAt ?? "Just now" }
          : alert,
      ),
    );
    setSelectedIds([]);
    toast(`${idsToAcknowledge.size} alert${idsToAcknowledge.size === 1 ? "" : "s"} acknowledged in this view.`);
  }

  function toggleAlertSelection(alertId: string, checked: boolean) {
    setSelectedIds((current) =>
      checked
        ? current.includes(alertId)
          ? current
          : [...current, alertId]
        : current.filter((id) => id !== alertId),
    );
  }

  function toggleVisibleSelection(checked: boolean) {
    setSelectedIds((current) => {
      if (checked) return [...new Set([...current, ...visibleOpenIds])];
      return current.filter((id) => !visibleOpenIds.includes(id));
    });
  }

  function resetFilters() {
    setSeverity("all");
    setStatusFilter("all");
    setTypeFilter("all");
    setCameraFilter("all");
  }

  function openAlert(alert: Alert) {
    setSelectedAlertId(alert.id);
    setNoteDraft("");
  }

  function handleRowKeyDown(event: KeyboardEvent<HTMLTableRowElement>, alert: Alert) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAlert(alert);
    }
  }

  function addNote() {
    const note = noteDraft.trim();
    if (!selectedAlert || !note) return;
    setNotes((current) => ({
      ...current,
      [selectedAlert.id]: [...(current[selectedAlert.id] ?? []), note],
    }));
    setNoteDraft("");
    toast("Note added to this alert in the current view.");
  }

  return (
    <main className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader title="Alerts" description="Review sample alerts and delivery status." />
      <DemoBanner />

      <section aria-label="Alert summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={BellRing} label="Open" value={openAlerts.length} />
        <SummaryCard
          icon={ShieldAlert}
          label="Critical"
          value={openAlerts.filter((alert) => alert.severity === "critical").length}
        />
        <SummaryCard icon={CheckCircle2} label="Reviewed today" value={todayReviewedCount} />
        <SummaryCard icon={CircleAlert} label="False alarms" value={falseAlarmCount} />
      </section>

      <Card>
        <CardContent className="pt-6">
          <FieldGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Field>
              <FieldLabel htmlFor="alerts-severity">Severity</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (isSeverityFilter(value)) setSeverity(value);
                }}
                value={severity}
              >
                <SelectTrigger className="w-full" id="alerts-severity"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All severities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="review">Review</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="alerts-status">Status</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (isStatusFilter(value)) setStatusFilter(value);
                }}
                value={statusFilter}
              >
                <SelectTrigger className="w-full" id="alerts-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="acknowledged">Reviewed</SelectItem>
                    <SelectItem value="false-alarm">False alarm</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="alerts-type">Alert type</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (isAlertTypeFilter(value)) setTypeFilter(value);
                }}
                value={typeFilter}
              >
                <SelectTrigger className="w-full" id="alerts-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All types</SelectItem>
                    {alertTypes.map((type) => (
                      <SelectItem className="capitalize" key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="alerts-camera">Camera</FieldLabel>
              <Select onValueChange={setCameraFilter} value={cameraFilter}>
                <SelectTrigger className="w-full" id="alerts-camera"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All cameras</SelectItem>
                    {cameras.map((camera) => (
                      <SelectItem key={camera.code} value={camera.code}>{camera.code} · {camera.name}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-muted-foreground text-sm">
              {filteredAlerts.length} alert{filteredAlerts.length === 1 ? "" : "s"}
              {selectedOpenCount > 0 && <span className="ml-2">· {selectedOpenCount} selected</span>}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={resetFilters} size="sm" variant="ghost">Reset filters</Button>
              <Button disabled={selectedOpenCount === 0} onClick={acknowledgeSelected} size="sm">
                <Check data-icon="inline-start" />
                Acknowledge selected
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        {filteredAlerts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Select all open alerts shown"
                    checked={allVisibleOpenSelected ? true : selectedVisibleOpenCount > 0 ? "indeterminate" : false}
                    disabled={visibleOpenIds.length === 0}
                    onCheckedChange={(checked) => toggleVisibleSelection(checked === true)}
                  />
                </TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Alert type</TableHead>
                <TableHead>Camera</TableHead>
                <TableHead>Person</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Delivery</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlerts.map((alert) => {
                const cameraName = cameras.find((camera) => camera.code === alert.cameraCode)?.name ?? alert.cameraCode;
                return (
                  <TableRow
                    aria-label={`Open ${alert.type} alert from ${alert.cameraCode}`}
                    className="cursor-pointer focus-visible:bg-muted/70 focus-visible:outline-none"
                    key={alert.id}
                    onClick={() => openAlert(alert)}
                    onKeyDown={(event) => handleRowKeyDown(event, alert)}
                    tabIndex={0}
                  >
                    <TableCell onClick={(event) => event.stopPropagation()}>
                      <Checkbox
                        aria-label={`Select alert ${alert.id}`}
                        checked={selectedIds.includes(alert.id)}
                        disabled={alert.status !== "open"}
                        onCheckedChange={(checked) => toggleAlertSelection(alert.id, checked === true)}
                      />
                    </TableCell>
                    <TableCell><SeverityBadge severity={alert.severity} /></TableCell>
                    <TableCell className="font-medium capitalize">{alert.type}</TableCell>
                    <TableCell>
                      <span className="font-medium">{alert.cameraCode}</span>
                      <span className="text-muted-foreground ml-2 text-xs">{cameraName}</span>
                    </TableCell>
                    <TableCell>
                      <span>{alert.personLabel}</span>
                      {alert.personLabel === "Unknown" && <Badge className="ml-2" variant="outline">Unknown</Badge>}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">{alert.time}</TableCell>
                    <TableCell><AlertStatusBadge status={alert.status} /></TableCell>
                    <TableCell>
                      <div aria-label="Delivery status" className="flex items-center gap-2">
                        {deliveryChannels.map(({ id, label }) => (
                          <DeliveryMark key={id} label={label} status={alert.delivery[id]} />
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <EmptyState
            className="m-4"
            description="Try changing the filters or resetting them to see sample alerts."
            icon={BellRing}
            title="No alerts match these filters"
            action={<Button onClick={resetFilters} variant="outline">Reset filters</Button>}
          />
        )}
      </Card>

      <Sheet
        onOpenChange={(open) => {
          if (!open) {
            setSelectedAlertId(null);
            setNoteDraft("");
          }
        }}
        open={selectedAlert !== null}
      >
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
          {selectedAlert && (
            <>
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2 pr-7">
                  <SheetTitle className="capitalize">{selectedAlert.type}</SheetTitle>
                  <SeverityBadge severity={selectedAlert.severity} />
                </div>
                <SheetDescription>
                  {selectedAlert.id} · {selectedAlert.date} at {selectedAlert.time}
                </SheetDescription>
              </SheetHeader>

              <div className="grid gap-5 px-4 pb-4">
                <CameraPlaceholder
                  className="rounded-lg"
                  offline={selectedCamera?.streamStatus === "offline"}
                />
                <p className="text-sm leading-relaxed">{selectedAlert.summary}</p>
                <dl className="grid grid-cols-2 gap-3 rounded-lg border p-3">
                  <div>
                    <dt className="text-muted-foreground text-xs">Camera</dt>
                    <dd className="mt-1 text-sm font-medium">{selectedAlert.cameraCode} · {selectedCamera?.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Person</dt>
                    <dd className="mt-1 text-sm font-medium">{selectedAlert.personLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Status</dt>
                    <dd className="mt-1"><AlertStatusBadge status={selectedAlert.status} /></dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Detected</dt>
                    <dd className="mt-1 text-sm font-medium">{selectedAlert.date} · {selectedAlert.time}</dd>
                  </div>
                </dl>

                <section aria-labelledby="alert-timeline-title" className="grid gap-3">
                  <h3 className="text-sm font-semibold" id="alert-timeline-title">Timeline</h3>
                  <AlertTimeline alert={selectedAlert} />
                </section>
                <Separator />
                <section aria-labelledby="alert-delivery-title" className="grid gap-3">
                  <h3 className="text-sm font-semibold" id="alert-delivery-title">Delivery status</h3>
                  <DeliveryChannels alert={selectedAlert} />
                </section>
                <Separator />
                <section aria-labelledby="alert-notes-title" className="grid gap-3">
                  <h3 className="text-sm font-semibold" id="alert-notes-title">Notes</h3>
                  {(notes[selectedAlert.id] ?? []).length > 0 && (
                    <ul className="grid gap-2">
                      {(notes[selectedAlert.id] ?? []).map((note, index) => (
                        <li className="rounded-md bg-muted/50 p-3 text-sm" key={`${index}-${note}`}>{note}</li>
                      ))}
                    </ul>
                  )}
                  <Field>
                    <FieldLabel htmlFor="alert-note">Add a note</FieldLabel>
                    <Textarea
                      id="alert-note"
                      onChange={(event) => setNoteDraft(event.target.value)}
                      placeholder="Add context for this alert..."
                      rows={3}
                      value={noteDraft}
                    />
                  </Field>
                  <Button disabled={!noteDraft.trim()} onClick={addNote} variant="outline">Add note</Button>
                </section>
              </div>

              <SheetFooter className="sticky bottom-0 border-t bg-background/95 sm:flex-row">
                <Button
                  className="flex-1"
                  disabled={selectedAlert.status !== "open"}
                  onClick={() => updateAlertStatus(selectedAlert.id, "acknowledged")}
                  variant="outline"
                >
                  <Check data-icon="inline-start" />
                  Acknowledge
                </Button>
                <Button
                  className="flex-1"
                  disabled={selectedAlert.status !== "open"}
                  onClick={() => updateAlertStatus(selectedAlert.id, "false-alarm")}
                  variant="secondary"
                >
                  <CircleAlert data-icon="inline-start" />
                  Mark false alarm
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </main>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BellRing;
  label: string;
  value: number;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">{label}</CardTitle>
        <Icon aria-hidden="true" className="text-muted-foreground size-4" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}
