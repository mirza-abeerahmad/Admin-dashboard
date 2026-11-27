"use client";

import { useMemo, useState, type ReactNode } from "react";

import { Check, Save, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { DemoBanner, PageHeader } from "@/components/neurosight/foundation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { AlertChannel, AlertSeverity, AuditActionType, AuditLogRecord } from "@/data/mock";

type SettingsValues = {
  telegramToken: string;
  telegramChatId: string;
  smtpHost: string;
  smtpPort: string;
  smtpUsername: string;
  smtpPassword: string;
  senderEmail: string;
  alertCooldown: string;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  severityChannels: Record<AlertSeverity, Record<AlertChannel, boolean>>;
  clipRetentionDays: string;
  snapshotRetentionDays: string;
  eventRetentionDays: string;
  encryptFaceData: boolean;
  consentText: string;
  minimumPasswordLength: string;
  requireUppercase: boolean;
  requireNumber: boolean;
  requireSymbol: boolean;
  sessionTimeoutMinutes: string;
  twoStepLogin: boolean;
};

const initialSettings: SettingsValues = {
  telegramToken: "sample-telegram-bot-token",
  telegramChatId: "-100123456789",
  smtpHost: "smtp.example.test",
  smtpPort: "587",
  smtpUsername: "notifications@example.test",
  smtpPassword: "prototype-smtp-password",
  senderEmail: "alerts@example.test",
  alertCooldown: "15",
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
  severityChannels: {
    critical: { telegram: true, email: true, dashboard: true },
    review: { telegram: false, email: true, dashboard: true },
    info: { telegram: false, email: false, dashboard: true },
  },
  clipRetentionDays: "30",
  snapshotRetentionDays: "30",
  eventRetentionDays: "90",
  encryptFaceData: true,
  consentText:
    "I consent to the use of my face profile for access awareness and security notifications. I understand that I can request removal of my profile.",
  minimumPasswordLength: "12",
  requireUppercase: true,
  requireNumber: true,
  requireSymbol: false,
  sessionTimeoutMinutes: "30",
  twoStepLogin: false,
};

const channels: { id: AlertChannel; label: string }[] = [
  { id: "telegram", label: "Telegram" },
  { id: "email", label: "Email" },
  { id: "dashboard", label: "Dashboard" },
];
const severities: { id: AlertSeverity; label: string }[] = [
  { id: "critical", label: "Critical" },
  { id: "review", label: "Review" },
  { id: "info", label: "Info" },
];
const auditActions: { id: AuditActionType; label: string }[] = [
  { id: "login", label: "Login" },
  { id: "person-enrolled", label: "Person enrolled" },
  { id: "rule-changed", label: "Rule changed" },
  { id: "user-added", label: "User added" },
];

type AuditFilter = "all" | AuditActionType;

function isAuditFilter(value: string): value is AuditFilter {
  return value === "all" || auditActions.some((action) => action.id === value);
}

function SettingsCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ToggleSetting({
  id,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={id}>{title}</FieldLabel>
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
      <Switch checked={checked} id={id} onCheckedChange={onCheckedChange} />
    </Field>
  );
}

export default function SettingsPage({ auditLog }: { auditLog: AuditLogRecord[] }) {
  const [settings, setSettings] = useState(initialSettings);
  const [savedSettings, setSavedSettings] = useState(initialSettings);
  const [auditSearch, setAuditSearch] = useState("");
  const [auditFilter, setAuditFilter] = useState<AuditFilter>("all");
  const isDirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  const filteredAuditLog = useMemo(() => {
    const query = auditSearch.trim().toLowerCase();
    return auditLog.filter((entry) => {
      if (auditFilter !== "all" && entry.actionType !== auditFilter) return false;
      return (
        !query ||
        [entry.user, entry.action, entry.date, entry.time]
          .join(" ")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [auditFilter, auditLog, auditSearch]);

  function updateSetting<Key extends keyof SettingsValues>(key: Key, value: SettingsValues[Key]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function updateChannel(severity: AlertSeverity, channel: AlertChannel, checked: boolean) {
    setSettings((current) => ({
      ...current,
      severityChannels: {
        ...current.severityChannels,
        [severity]: {
          ...current.severityChannels[severity],
          [channel]: checked,
        },
      },
    }));
  }

  function saveSettings() {
    setSavedSettings(settings);
    toast.success("Prototype: settings updated in this view only. Nothing was persisted.");
  }

  function sendTestMessage() {
    toast.success("Prototype: Telegram test message sent (mock).");
  }

  function sendTestEmail() {
    toast.success("Prototype: test email sent (mock).");
  }

  return (
    <main className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader
        title="Settings"
        description="Configure prototype notification, privacy, and account preferences."
        actions={
          <>
            {isDirty && <Badge variant="outline">Unsaved changes</Badge>}
            <Button disabled={!isDirty} onClick={saveSettings}>
              {isDirty ? <Save data-icon="inline-start" /> : <Check data-icon="inline-start" />}
              Save changes
            </Button>
          </>
        }
      />
      <DemoBanner />

      <Tabs defaultValue="notifications">
        <TabsList className="h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="privacy">Privacy and Retention</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent className="mt-4 flex flex-col gap-4" value="notifications">
          <div className="grid gap-4 xl:grid-cols-2">
            <SettingsCard
              description="Sample Telegram credentials. They are masked and are not connected to a service."
              title="Telegram"
            >
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="settings-telegram-token">Bot token</FieldLabel>
                  <Input
                    autoComplete="new-password"
                    id="settings-telegram-token"
                    onChange={(event) => updateSetting("telegramToken", event.target.value)}
                    type="password"
                    value={settings.telegramToken}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="settings-telegram-chat-id">Chat ID</FieldLabel>
                  <Input
                    id="settings-telegram-chat-id"
                    onChange={(event) => updateSetting("telegramChatId", event.target.value)}
                    value={settings.telegramChatId}
                  />
                </Field>
                <Button className="w-fit" onClick={sendTestMessage} type="button" variant="outline">
                  Send test message
                </Button>
              </FieldGroup>
            </SettingsCard>

            <SettingsCard
              description="Demo SMTP values only. Test messages are never sent."
              title="Email / SMTP"
            >
              <FieldGroup className="gap-4">
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
                  <Field>
                    <FieldLabel htmlFor="settings-smtp-host">SMTP host</FieldLabel>
                    <Input
                      id="settings-smtp-host"
                      onChange={(event) => updateSetting("smtpHost", event.target.value)}
                      value={settings.smtpHost}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="settings-smtp-port">Port</FieldLabel>
                    <Input
                      id="settings-smtp-port"
                      min="1"
                      onChange={(event) => updateSetting("smtpPort", event.target.value)}
                      type="number"
                      value={settings.smtpPort}
                    />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="settings-smtp-username">Username</FieldLabel>
                    <Input
                      id="settings-smtp-username"
                      onChange={(event) => updateSetting("smtpUsername", event.target.value)}
                      value={settings.smtpUsername}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="settings-smtp-password">Password</FieldLabel>
                    <Input
                      autoComplete="new-password"
                      id="settings-smtp-password"
                      onChange={(event) => updateSetting("smtpPassword", event.target.value)}
                      type="password"
                      value={settings.smtpPassword}
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="settings-sender-email">Sender</FieldLabel>
                  <Input
                    id="settings-sender-email"
                    onChange={(event) => updateSetting("senderEmail", event.target.value)}
                    type="email"
                    value={settings.senderEmail}
                  />
                </Field>
                <Button className="w-fit" onClick={sendTestEmail} type="button" variant="outline">
                  Send test email
                </Button>
              </FieldGroup>
            </SettingsCard>

            <SettingsCard
              description="These preferences are only reflected in the current page state."
              title="Alert timing"
            >
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="settings-alert-cooldown">Alert cooldown (minutes)</FieldLabel>
                  <Input
                    id="settings-alert-cooldown"
                    min="0"
                    onChange={(event) => updateSetting("alertCooldown", event.target.value)}
                    type="number"
                    value={settings.alertCooldown}
                  />
                </Field>
                <ToggleSetting
                  checked={settings.quietHoursEnabled}
                  description="Suppress non-critical notification channels during this period."
                  id="settings-quiet-hours"
                  onCheckedChange={(checked) => updateSetting("quietHoursEnabled", checked)}
                  title="Enable quiet hours"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="settings-quiet-start">Quiet hours start</FieldLabel>
                    <Input
                      disabled={!settings.quietHoursEnabled}
                      id="settings-quiet-start"
                      onChange={(event) => updateSetting("quietHoursStart", event.target.value)}
                      type="time"
                      value={settings.quietHoursStart}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="settings-quiet-end">Quiet hours end</FieldLabel>
                    <Input
                      disabled={!settings.quietHoursEnabled}
                      id="settings-quiet-end"
                      onChange={(event) => updateSetting("quietHoursEnd", event.target.value)}
                      type="time"
                      value={settings.quietHoursEnd}
                    />
                  </Field>
                </div>
              </FieldGroup>
            </SettingsCard>

            <SettingsCard
              description="Select which channels receive each alert severity."
              title="Severity-to-channel matrix"
            >
              <FieldSet>
                <FieldLegend>Notification routing</FieldLegend>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Severity</TableHead>
                        {channels.map((channel) => <TableHead className="text-center" key={channel.id}>{channel.label}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {severities.map((severity) => (
                        <TableRow key={severity.id}>
                          <TableCell className="font-medium">{severity.label}</TableCell>
                          {channels.map((channel) => (
                            <TableCell className="text-center" key={channel.id}>
                              <Checkbox
                                aria-label={`${severity.label} alerts to ${channel.label}`}
                                checked={settings.severityChannels[severity.id][channel.id]}
                                onCheckedChange={(checked) =>
                                  updateChannel(severity.id, channel.id, checked === true)
                                }
                              />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </FieldSet>
            </SettingsCard>
          </div>
        </TabsContent>

        <TabsContent className="mt-4 flex flex-col gap-4" value="privacy">
          <SettingsCard
            description="Retention values are illustrative and do not control storage."
            title="Data retention"
          >
            <FieldGroup className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="settings-clip-retention">Clips (days)</FieldLabel>
                <Input
                  id="settings-clip-retention"
                  min="1"
                  onChange={(event) => updateSetting("clipRetentionDays", event.target.value)}
                  type="number"
                  value={settings.clipRetentionDays}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="settings-snapshot-retention">Snapshots (days)</FieldLabel>
                <Input
                  id="settings-snapshot-retention"
                  min="1"
                  onChange={(event) => updateSetting("snapshotRetentionDays", event.target.value)}
                  type="number"
                  value={settings.snapshotRetentionDays}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="settings-event-retention">Events (days)</FieldLabel>
                <Input
                  id="settings-event-retention"
                  min="1"
                  onChange={(event) => updateSetting("eventRetentionDays", event.target.value)}
                  type="number"
                  value={settings.eventRetentionDays}
                />
              </Field>
            </FieldGroup>
          </SettingsCard>

          <SettingsCard
            description="Face-data encryption is shown as enabled for this prototype. No face data is processed or stored."
            title="Face data and consent"
          >
            <FieldGroup className="gap-5">
              <ToggleSetting
                checked={settings.encryptFaceData}
                description="Visual placeholder only; no encryption is performed."
                id="settings-encrypt-face-data"
                onCheckedChange={(checked) => updateSetting("encryptFaceData", checked)}
                title="Encrypt face data"
              />
              <Field>
                <FieldLabel htmlFor="settings-consent-text">Consent text</FieldLabel>
                <Textarea
                  id="settings-consent-text"
                  onChange={(event) => updateSetting("consentText", event.target.value)}
                  rows={5}
                  value={settings.consentText}
                />
              </Field>
            </FieldGroup>
          </SettingsCard>

          <Alert>
            <ShieldCheck aria-hidden="true" />
            <AlertTitle>Deleting a person's data</AlertTitle>
            <AlertDescription>
              In a connected system, removing a person's data should also remove their profile photos, face template, and
              related records according to the retention policy. This prototype stores none of that data.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent className="mt-4 flex flex-col gap-4" value="security">
          <SettingsCard
            description="Illustrative controls only. This prototype has no real authentication or session management."
            title="Password and session policy"
          >
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="settings-minimum-password">Minimum password length</FieldLabel>
                <Input
                  className="max-w-40"
                  id="settings-minimum-password"
                  min="8"
                  onChange={(event) => updateSetting("minimumPasswordLength", event.target.value)}
                  type="number"
                  value={settings.minimumPasswordLength}
                />
              </Field>
              <FieldSet>
                <FieldLegend>Password requirements</FieldLegend>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field orientation="horizontal">
                    <Checkbox
                      checked={settings.requireUppercase}
                      id="settings-require-uppercase"
                      onCheckedChange={(checked) => updateSetting("requireUppercase", checked === true)}
                    />
                    <FieldLabel htmlFor="settings-require-uppercase">Require uppercase</FieldLabel>
                  </Field>
                  <Field orientation="horizontal">
                    <Checkbox
                      checked={settings.requireNumber}
                      id="settings-require-number"
                      onCheckedChange={(checked) => updateSetting("requireNumber", checked === true)}
                    />
                    <FieldLabel htmlFor="settings-require-number">Require a number</FieldLabel>
                  </Field>
                  <Field orientation="horizontal">
                    <Checkbox
                      checked={settings.requireSymbol}
                      id="settings-require-symbol"
                      onCheckedChange={(checked) => updateSetting("requireSymbol", checked === true)}
                    />
                    <FieldLabel htmlFor="settings-require-symbol">Require a symbol</FieldLabel>
                  </Field>
                </div>
              </FieldSet>
              <Field>
                <FieldLabel htmlFor="settings-session-timeout">Session timeout (minutes)</FieldLabel>
                <Input
                  className="max-w-40"
                  id="settings-session-timeout"
                  min="1"
                  onChange={(event) => updateSetting("sessionTimeoutMinutes", event.target.value)}
                  type="number"
                  value={settings.sessionTimeoutMinutes}
                />
              </Field>
              <ToggleSetting
                checked={settings.twoStepLogin}
                description="Visual placeholder only; no verification codes or authentication are used."
                id="settings-two-step-login"
                onCheckedChange={(checked) => updateSetting("twoStepLogin", checked)}
                title="Two-step login"
              />
            </FieldGroup>
          </SettingsCard>
        </TabsContent>

        <TabsContent className="mt-4 flex flex-col gap-4" value="audit">
          <SettingsCard
            description="Sample activity from the prototype. This log is read-only."
            title="Audit Log"
          >
            <div className="mb-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
              <Field>
                <FieldLabel htmlFor="audit-search">Search audit log</FieldLabel>
                <div className="relative">
                  <Search aria-hidden="true" className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                  <Input
                    className="pl-9"
                    id="audit-search"
                    onChange={(event) => setAuditSearch(event.target.value)}
                    placeholder="Search user or action..."
                    value={auditSearch}
                  />
                </div>
              </Field>
              <Field>
                <FieldLabel htmlFor="audit-action-filter">Action type</FieldLabel>
                <Select
                  onValueChange={(value) => {
                    if (isAuditFilter(value)) setAuditFilter(value);
                  }}
                  value={auditFilter}
                >
                  <SelectTrigger className="w-full" id="audit-action-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">All actions</SelectItem>
                      {auditActions.map((action) => (
                        <SelectItem key={action.id} value={action.id}>{action.label}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <p aria-live="polite" className="text-muted-foreground mb-3 text-sm">
              {filteredAuditLog.length} sample entr{filteredAuditLog.length === 1 ? "y" : "ies"}
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuditLog.length ? (
                  filteredAuditLog.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {entry.date} · {entry.time}
                      </TableCell>
                      <TableCell className="font-medium">{entry.user}</TableCell>
                      <TableCell>
                        <Badge className="mb-1 capitalize" variant="outline">
                          {auditActions.find((action) => action.id === entry.actionType)?.label ?? entry.actionType}
                        </Badge>
                        <p>{entry.action}</p>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-center" colSpan={3}>
                      No audit entries match these filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </SettingsCard>
        </TabsContent>
      </Tabs>
    </main>
  );
}
