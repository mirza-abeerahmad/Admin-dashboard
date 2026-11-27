"use client";

import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  Download,
  FileText,
  Search,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { CameraPlaceholder, DemoBanner, EmptyState, PageHeader, StatusBadge } from "@/components/neurosight/foundation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Camera, EventRecord } from "@/data/mock";

type SortKey = "date" | "cameraCode" | "personLabel" | "eventType" | "trackId";
type SortDirection = "asc" | "desc";
type EventFilterType = "all" | EventRecord["eventType"];

const eventTypes: EventRecord["eventType"][] = ["entry", "exit", "zone presence", "idle", "alert"];
const pageSizes = [10, 20, 50];

function isEventFilterType(value: string): value is EventFilterType {
  return value === "all" || eventTypes.some((type) => type === value);
}

function EventTypeBadge({ type }: { type: EventRecord["eventType"] }) {
  const status = type === "alert" ? "critical" : type === "idle" ? "review" : "info";
  return (
    <StatusBadge status={status}>
      <span className="capitalize">{type}</span>
    </StatusBadge>
  );
}

function SortButton({
  label,
  sortKey,
  currentKey,
  direction,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  currentKey: SortKey;
  direction: SortDirection;
  onSort: (key: SortKey) => void;
}) {
  const Icon = currentKey !== sortKey ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <button
      aria-label={`Sort by ${label}`}
      className="inline-flex items-center gap-1.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => onSort(sortKey)}
      type="button"
    >
      {label}
      <Icon aria-hidden="true" className="size-3.5 text-muted-foreground" />
    </button>
  );
}

function EventDetails({ event, cameraName }: { event: EventRecord | null; cameraName: string }) {
  if (!event) return null;

  const details: [string, ReactNode][] = [
    ["Time", `${event.date} · ${event.time}`],
    ["Camera", `${cameraName} · ${event.cameraCode}`],
    ["Person", event.personLabel],
    ["Event type", <span className="capitalize">{event.eventType}</span>],
    ["Track ID", event.trackId],
    ["Record status", event.status === "review" ? "Needs review" : "Logged"],
  ];

  return (
    <>
      <CameraPlaceholder className="rounded-none" />
      <div className="grid gap-4 px-4">
        <p className="text-sm leading-relaxed">{event.details}</p>
        <dl className="grid gap-4">
          {details.map(([label, value]) => (
            <div className="flex items-start justify-between gap-4 border-b pb-3 last:border-0" key={label}>
              <dt className="text-muted-foreground text-sm">{label}</dt>
              <dd className="text-right text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground text-xs">Snapshot unavailable in this demo interface.</p>
      </div>
    </>
  );
}

export default function EventsPage({ cameras, events }: { cameras: Camera[]; events: EventRecord[] }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [cameraCode, setCameraCode] = useState("all");
  const [person, setPerson] = useState("all");
  const [eventType, setEventType] = useState<EventFilterType>("all");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);

  const peopleOptions = useMemo(
    () => [...new Set(events.map((event) => event.personLabel))].sort((a, b) => a.localeCompare(b)),
    [events],
  );

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events
      .filter((event) => {
        if (startDate && event.date < startDate) return false;
        if (endDate && event.date > endDate) return false;
        if (cameraCode !== "all" && event.cameraCode !== cameraCode) return false;
        if (person !== "all" && event.personLabel !== person) return false;
        if (eventType !== "all" && event.eventType !== eventType) return false;
        if (
          query &&
          ![
            event.id,
            event.cameraCode,
            event.personLabel,
            event.eventType,
            event.trackId,
            event.activity,
            event.classification,
            event.date,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const left = sortKey === "date" ? `${a.date} ${a.time}` : a[sortKey];
        const right = sortKey === "date" ? `${b.date} ${b.time}` : b[sortKey];
        const order = String(left).localeCompare(String(right), undefined, { numeric: true });
        return sortDirection === "asc" ? order : -order;
      });
  }, [cameraCode, endDate, eventType, events, person, search, sortDirection, sortKey, startDate]);

  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const pageEvents = filteredEvents.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const selectedCameraName = cameras.find((camera) => camera.code === selectedEvent?.cameraCode)?.name ?? "Camera";

  function changeSort(key: SortKey) {
    if (sortKey === key) setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDirection("asc");
    }
    setPage(0);
  }

  function changeEventType(value: string) {
    if (isEventFilterType(value)) {
      setEventType(value);
      setPage(0);
    }
  }

  function resetFilters() {
    setStartDate("");
    setEndDate("");
    setCameraCode("all");
    setPerson("all");
    setEventType("all");
    setSearch("");
    setPage(0);
  }

  function openEvent(event: EventRecord) {
    setSelectedEvent(event);
  }

  function handleRowKeyDown(event: KeyboardEvent<HTMLTableRowElement>, row: EventRecord) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openEvent(row);
    }
  }

  return (
    <main className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader
        title="Event Logs"
        description="Review sample activity across your cameras."
        actions={
          <>
            <Button onClick={() => toast("Prototype: export not implemented")} variant="outline">
              <Download data-icon="inline-start" />
              Export CSV
            </Button>
            <Button onClick={() => toast("Prototype: export not implemented")} variant="outline">
              <FileText data-icon="inline-start" />
              Export PDF
            </Button>
          </>
        }
      />
      <DemoBanner />

      <Card>
        <CardContent className="pt-6">
          <FieldGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <Field>
              <FieldLabel htmlFor="events-start-date">From</FieldLabel>
              <div className="relative">
                <CalendarDays aria-hidden="true" className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                <Input
                  className="pl-9"
                  id="events-start-date"
                  onChange={(event) => {
                    setStartDate(event.target.value);
                    setPage(0);
                  }}
                  type="date"
                  value={startDate}
                />
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="events-end-date">To</FieldLabel>
              <div className="relative">
                <CalendarDays aria-hidden="true" className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                <Input
                  className="pl-9"
                  id="events-end-date"
                  onChange={(event) => {
                    setEndDate(event.target.value);
                    setPage(0);
                  }}
                  type="date"
                  value={endDate}
                />
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="events-camera">Camera</FieldLabel>
              <Select onValueChange={(value) => { setCameraCode(value); setPage(0); }} value={cameraCode}>
                <SelectTrigger className="w-full" id="events-camera"><SelectValue /></SelectTrigger>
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
            <Field>
              <FieldLabel htmlFor="events-person">Person</FieldLabel>
              <Select onValueChange={(value) => { setPerson(value); setPage(0); }} value={person}>
                <SelectTrigger className="w-full" id="events-person"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All people</SelectItem>
                    {peopleOptions.map((name) => (
                      <SelectItem key={name} value={name}>{name}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="events-type">Event type</FieldLabel>
              <Select
                onValueChange={changeEventType}
                value={eventType}
              >
                <SelectTrigger className="w-full" id="events-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All event types</SelectItem>
                    {eventTypes.map((type) => (
                      <SelectItem className="capitalize" key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="events-search">Search</FieldLabel>
              <div className="relative">
                <Search aria-hidden="true" className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                <Input
                  className="pl-9"
                  id="events-search"
                  onChange={(event) => { setSearch(event.target.value); setPage(0); }}
                  placeholder="Person, camera, track ID..."
                  value={search}
                />
              </div>
            </Field>
          </FieldGroup>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-muted-foreground text-sm">
              Showing <span className="text-foreground font-medium">{filteredEvents.length ? currentPage * pageSize + 1 : 0}–{Math.min((currentPage + 1) * pageSize, filteredEvents.length)}</span> of{" "}
              <span className="text-foreground font-medium">{filteredEvents.length}</span> events
            </p>
            <Button onClick={resetFilters} size="sm" variant="ghost">Reset filters</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        {filteredEvents.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><SortButton currentKey={sortKey} direction={sortDirection} label="Time" onSort={changeSort} sortKey="date" /></TableHead>
                  <TableHead><SortButton currentKey={sortKey} direction={sortDirection} label="Camera" onSort={changeSort} sortKey="cameraCode" /></TableHead>
                  <TableHead><SortButton currentKey={sortKey} direction={sortDirection} label="Person" onSort={changeSort} sortKey="personLabel" /></TableHead>
                  <TableHead><SortButton currentKey={sortKey} direction={sortDirection} label="Event type" onSort={changeSort} sortKey="eventType" /></TableHead>
                  <TableHead><SortButton currentKey={sortKey} direction={sortDirection} label="Track ID" onSort={changeSort} sortKey="trackId" /></TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageEvents.map((event) => {
                  const cameraName = cameras.find((camera) => camera.code === event.cameraCode)?.name ?? event.cameraCode;
                  return (
                    <TableRow
                      aria-label={`Open ${event.eventType} event for ${event.personLabel}`}
                      className="cursor-pointer focus-visible:bg-muted/70 focus-visible:outline-none"
                      key={event.id}
                      onClick={() => openEvent(event)}
                      onKeyDown={(keyboardEvent) => handleRowKeyDown(keyboardEvent, event)}
                      tabIndex={0}
                    >
                      <TableCell className="font-medium">{event.date} <span className="text-muted-foreground">· {event.time}</span></TableCell>
                      <TableCell>
                        <span className="font-medium">{event.cameraCode}</span>
                        <span className="text-muted-foreground ml-2 text-xs">{cameraName}</span>
                      </TableCell>
                      <TableCell>
                        <span className="mr-2 inline-flex items-center gap-1.5">
                          <UserRound aria-hidden="true" className="text-muted-foreground size-3.5" />
                          {event.personLabel}
                        </span>
                        <Badge variant={event.personLabel === "Unknown" ? "outline" : "secondary"}>
                          {event.personLabel === "Unknown" ? "Unknown" : "Known"}
                        </Badge>
                      </TableCell>
                      <TableCell><EventTypeBadge type={event.eventType} /></TableCell>
                      <TableCell className="text-muted-foreground font-mono text-xs">{event.trackId}</TableCell>
                      <TableCell>
                        {event.status === "review" ? (
                          <StatusBadge status="review">Review</StatusBadge>
                        ) : (
                          <Badge variant="outline">Logged</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <div className="flex flex-col justify-between gap-3 border-t p-4 sm:flex-row sm:items-center">
              <div className="text-muted-foreground flex items-center gap-3 text-sm">
                <label htmlFor="events-page-size">Rows per page</label>
                <Select onValueChange={(value) => { setPageSize(Number(value)); setPage(0); }} value={`${pageSize}`}>
                  <SelectTrigger className="w-20" id="events-page-size"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {pageSizes.map((size) => <SelectItem key={size} value={`${size}`}>{size}</SelectItem>)}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <span>Page {currentPage + 1} of {pageCount}</span>
              </div>
              <div className="flex gap-2">
                <Button disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} size="sm" variant="outline">
                  Previous
                </Button>
                <Button disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)} size="sm" variant="outline">
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            className="m-4"
            description="Try changing the date range or clearing one or more filters."
            icon={Search}
            title="No events match these filters"
            action={<Button onClick={resetFilters} variant="outline">Reset filters</Button>}
          />
        )}
      </Card>

      <Sheet onOpenChange={(open) => { if (!open) setSelectedEvent(null); }} open={selectedEvent !== null}>
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Event details</SheetTitle>
            <SheetDescription>{selectedEvent?.id} · sample event record</SheetDescription>
          </SheetHeader>
          <EventDetails cameraName={selectedCameraName} event={selectedEvent} />
        </SheetContent>
      </Sheet>
    </main>
  );
}
