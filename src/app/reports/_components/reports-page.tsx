"use client";

import { useMemo, useState, type ReactNode } from "react";

import {
  AlertTriangle,
  CalendarDays,
  Clock3,
  Download,
  FileText,
  ShieldCheck,
  UsersRound,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import { DemoBanner, EmptyState, PageHeader, StatusBadge } from "@/components/neurosight/foundation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Camera, ReportRecord } from "@/data/mock";

type DateRange = "today" | "7d" | "30d" | "custom";

const alertTypes = ["restricted zone", "loitering", "unknown face", "spoof attempt", "camera offline"] as const;
const dateRanges: { value: DateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "custom", label: "Custom" },
];
const peakHourLabels = Array.from({ length: 24 }, (_, hour) => ({
  hour,
  label: `${String(hour).padStart(2, "0")}:00`,
}));

const visitorsConfig = {
  visitors: { color: "var(--chart-1)", label: "Visitors" },
} satisfies ChartConfig;
const peakHoursConfig = {
  visitors: { color: "var(--chart-2)", label: "Visitors" },
} satisfies ChartConfig;
const alertTypesConfig = {
  alerts: { color: "var(--chart-3)", label: "Alerts" },
} satisfies ChartConfig;
const identityConfig = {
  known: { color: "var(--chart-1)", label: "Known" },
  unknown: { color: "var(--chart-4)", label: "Unknown" },
} satisfies ChartConfig;
const cameraEventsConfig = {
  events: { color: "var(--chart-5)", label: "Events" },
} satisfies ChartConfig;

function dateDaysAgo(referenceDate: string, daysAgo: number) {
  const date = new Date(`${referenceDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
  children,
}: {
  icon: typeof UsersRound;
  label: string;
  value: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">{label}</CardTitle>
        <Icon aria-hidden="true" className="text-muted-foreground size-4" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        {children}
        {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function TopAlertTypesTable({ data }: { data: { type: string; alerts: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top alert types</CardTitle>
        <CardDescription>Alert volume for the selected period</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Alert type</TableHead>
              <TableHead className="text-right">Count</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length ? (
              data.map(({ type, alerts }) => (
                <TableRow key={type}>
                  <TableCell className="font-medium capitalize">{type}</TableCell>
                  <TableCell className="text-right tabular-nums">{alerts}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell className="text-muted-foreground text-center" colSpan={2}>No alert records</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function CameraUptimeTable({ cameras }: { cameras: Camera[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Camera uptime</CardTitle>
        <CardDescription>Sample connection availability by camera</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Camera</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Uptime</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cameras.length ? (
              cameras.map((camera) => (
                <TableRow key={camera.code}>
                  <TableCell>
                    <span className="font-medium">{camera.code}</span>
                    <span className="text-muted-foreground ml-2 text-xs">{camera.name}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={camera.streamStatus === "live" ? "connected" : "offline"}>
                      {camera.streamStatus === "live" ? "Connected" : "Offline"}
                    </StatusBadge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{camera.uptime}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell className="text-muted-foreground text-center" colSpan={3}>No cameras selected</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function ReportsPage({ cameras, history }: { cameras: Camera[]; history: ReportRecord[] }) {
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  const [cameraCode, setCameraCode] = useState("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const earliestDate = history[history.length - 1]?.date ?? "";
  const latestDate = history[0]?.date ?? "";
  const selectedCameraList = cameraCode === "all" ? cameras : cameras.filter((camera) => camera.code === cameraCode);
  const dateBounds = useMemo(() => {
    if (dateRange === "today") return { start: latestDate, end: latestDate };
    if (dateRange === "7d") return { start: dateDaysAgo(latestDate, 6), end: latestDate };
    if (dateRange === "30d") return { start: earliestDate, end: latestDate };
    return { start: customStart, end: customEnd };
  }, [customEnd, customStart, dateRange, earliestDate, latestDate]);

  const filteredHistory = useMemo(
    () =>
      history.filter(
        (record) =>
          (!dateBounds.start || record.date >= dateBounds.start) &&
          (!dateBounds.end || record.date <= dateBounds.end) &&
          (cameraCode === "all" || record.cameraCode === cameraCode),
      ),
    [cameraCode, dateBounds.end, dateBounds.start, history],
  );

  const visitors = filteredHistory.filter((record) => record.eventType === "entry");
  const knownVisitors = visitors.filter((record) => record.personLabel !== "Unknown").length;
  const unknownVisitors = visitors.length - knownVisitors;
  const alertRecords = filteredHistory.filter((record) => record.alertType !== null);
  const falseAlarmCount = alertRecords.filter((record) => record.isFalseAlarm).length;
  const alertDelays = alertRecords.flatMap((record) =>
    record.alertDelayMinutes === null ? [] : [record.alertDelayMinutes],
  );
  const averageAlertDelay =
    alertDelays.length > 0
      ? `${(alertDelays.reduce((sum, delay) => sum + delay, 0) / alertDelays.length).toFixed(1)} min`
      : "—";
  const falseAlarmRate = alertRecords.length > 0 ? `${((falseAlarmCount / alertRecords.length) * 100).toFixed(1)}%` : "0%";
  const averageUptime =
    selectedCameraList.length > 0
      ? `${(
          selectedCameraList.reduce((total, camera) => total + Number.parseFloat(camera.uptime), 0) /
          selectedCameraList.length
        ).toFixed(1)}%`
      : "—";

  const visitorsPerDay = useMemo(() => {
    const counts = new Map<string, number>();
    for (const visitor of visitors) counts.set(visitor.date, (counts.get(visitor.date) ?? 0) + 1);
    return [...counts.entries()]
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, count]) => ({ date, visitors: count }));
  }, [visitors]);

  const peakHours = useMemo(
    () =>
      peakHourLabels.map(({ hour, label }) => ({
        hour: label,
        visitors: visitors.filter((visitor) => visitor.hour === hour).length,
      })),
    [visitors],
  );

  const alertTypesData = useMemo(
    () =>
      alertTypes
        .map((type) => ({
          type,
          alerts: alertRecords.filter((record) => record.alertType === type).length,
        }))
        .sort((a, b) => b.alerts - a.alerts),
    [alertRecords],
  );

  const identityData = [
    { identity: "known", count: knownVisitors, fill: "var(--color-known)" },
    { identity: "unknown", count: unknownVisitors, fill: "var(--color-unknown)" },
  ];

  const eventsPerCamera = selectedCameraList.map((camera) => ({
    camera: camera.code,
    events: filteredHistory.filter((record) => record.cameraCode === camera.code).length,
  }));
  const topAlertTypes = alertTypesData.filter((item) => item.alerts > 0).slice(0, 5);

  return (
    <main className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader
        title="Reports"
        description="Sample analytics for visitor activity, alerts, and camera availability."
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
        <CardContent className="flex flex-col gap-4 pt-6 xl:flex-row xl:items-end xl:justify-between">
          <Field>
            <FieldLabel>Date range</FieldLabel>
            <ToggleGroup
              aria-label="Report date range"
              onValueChange={(value) => {
                const selectedRange = dateRanges.find((range) => range.value === value);
                if (selectedRange) setDateRange(selectedRange.value);
              }}
              type="single"
              value={dateRange}
              variant="outline"
            >
              {dateRanges.map((range) => (
                <ToggleGroupItem key={range.value} value={range.value}>{range.label}</ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2 xl:flex xl:items-end">
            {dateRange === "custom" && (
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="reports-start-date">From</FieldLabel>
                  <Input
                    id="reports-start-date"
                    max={customEnd || latestDate}
                    min={earliestDate}
                    onChange={(event) => setCustomStart(event.target.value)}
                    type="date"
                    value={customStart}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="reports-end-date">To</FieldLabel>
                  <Input
                    id="reports-end-date"
                    min={customStart || earliestDate}
                    max={latestDate}
                    onChange={(event) => setCustomEnd(event.target.value)}
                    type="date"
                    value={customEnd}
                  />
                </Field>
              </FieldGroup>
            )}
            <Field className="sm:min-w-64">
              <FieldLabel htmlFor="reports-camera">Camera</FieldLabel>
              <Select onValueChange={setCameraCode} value={cameraCode}>
                <SelectTrigger className="w-full" id="reports-camera">
                  <SelectValue />
                </SelectTrigger>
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
          </div>
        </CardContent>
      </Card>

      <section aria-label="Report key performance indicators" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard icon={UsersRound} label="Total visitors" value={String(visitors.length)} hint="Sample entry observations" />
        <MetricCard icon={UsersRound} label="Known vs unknown" value={`${knownVisitors} / ${unknownVisitors}`}>
          <div className="mt-1 flex gap-2">
            <Badge variant="secondary">Known</Badge>
            <Badge variant="outline">Unknown</Badge>
          </div>
        </MetricCard>
        <MetricCard icon={AlertTriangle} label="Alerts raised" value={String(alertRecords.length)} hint="Within the selected period" />
        <MetricCard icon={ShieldCheck} label="False-alarm rate" value={falseAlarmRate} hint={`${falseAlarmCount} sample false alarms`} />
        <MetricCard icon={Clock3} label="Average alert delay" value={averageAlertDelay} hint="From sample event data" />
        <MetricCard icon={Video} label="Camera uptime" value={averageUptime} hint={cameraCode === "all" ? "Average across all cameras" : "Selected camera"} />
      </section>

      {filteredHistory.length ? (
        <section aria-label="Report charts" className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            className="lg:col-span-2"
            description="Entry events grouped by calendar day"
            title="Visitors per day"
          >
            <ChartContainer className="h-64 w-full" config={visitorsConfig}>
              <AreaChart accessibilityLayer data={visitorsPerDay} margin={{ left: 4, right: 12, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="date"
                  interval={Math.max(0, Math.floor(visitorsPerDay.length / 7) - 1)}
                  tickFormatter={(value: string) => value.slice(5)}
                  tickLine={false}
                  tickMargin={8}
                />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Area
                  dataKey="visitors"
                  fill="var(--color-visitors)"
                  fillOpacity={0.22}
                  stroke="var(--color-visitors)"
                  strokeWidth={2}
                  type="monotone"
                />
              </AreaChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard description="Visitors grouped by hour of day" title="Peak hours">
            <ChartContainer className="h-64 w-full" config={peakHoursConfig}>
              <BarChart accessibilityLayer data={peakHours} margin={{ left: -12, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="hour"
                  interval={3}
                  tickLine={false}
                  tickMargin={8}
                />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} cursor={false} />
                <Bar dataKey="visitors" fill="var(--color-visitors)" radius={4} />
              </BarChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard description="Alerts grouped by rule type" title="Alerts by type">
            <ChartContainer className="h-64 w-full" config={alertTypesConfig}>
              <BarChart
                accessibilityLayer
                data={alertTypesData}
                layout="vertical"
                margin={{ left: 8, right: 12, top: 4 }}
              >
                <CartesianGrid horizontal={false} />
                <XAxis allowDecimals={false} axisLine={false} type="number" tickLine={false} />
                <YAxis
                  axisLine={false}
                  dataKey="type"
                  tickLine={false}
                  tickFormatter={(value: string) => value.replace(/\b\w/g, (letter) => letter.toUpperCase())}
                  type="category"
                  width={112}
                />
                <ChartTooltip content={<ChartTooltipContent />} cursor={false} />
                <Bar dataKey="alerts" fill="var(--color-alerts)" radius={4} />
              </BarChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard description="Entry observations for the selected period" title="Known vs unknown people">
            <ChartContainer className="mx-auto h-64 w-full max-w-sm" config={identityConfig}>
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent hideLabel nameKey="identity" />}
                  cursor={false}
                />
                <ChartLegend content={<ChartLegendContent nameKey="identity" />} />
                <Pie
                  data={identityData}
                  dataKey="count"
                  innerRadius={56}
                  nameKey="identity"
                  outerRadius={88}
                  paddingAngle={3}
                  strokeWidth={4}
                />
              </PieChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard description="All sample event records grouped by camera" title="Events per camera">
            <ChartContainer className="h-64 w-full" config={cameraEventsConfig}>
              <BarChart accessibilityLayer data={eventsPerCamera} margin={{ left: -12, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis axisLine={false} dataKey="camera" tickLine={false} tickMargin={8} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} cursor={false} />
                <Bar dataKey="events" fill="var(--color-events)" radius={4} />
              </BarChart>
            </ChartContainer>
          </ChartCard>
        </section>
      ) : (
        <EmptyState
          description="Choose a date range and camera that contain sample history."
          icon={CalendarDays}
          title="No report data for this selection"
        />
      )}

      <section aria-label="Report summaries" className="grid gap-4 xl:grid-cols-2">
        <TopAlertTypesTable data={topAlertTypes} />
        <CameraUptimeTable cameras={selectedCameraList} />
      </section>
    </main>
  );
}
