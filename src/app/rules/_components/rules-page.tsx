"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import {
  Camera as CameraIcon,
  Clock3,
  LayoutDashboard,
  Mail,
  Pencil,
  Plus,
  Smartphone,
  ShieldCheck,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  DemoBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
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
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  type AlertSeverity,
  type Camera,
  type Rule,
  type RuleChannel,
  type RuleProfile,
  customRuleTemplate,
  ruleTemplates,
  type Zone,
} from "@/data/mock";

type RuleDraft = Omit<Rule, "id">;

const channels: { value: RuleChannel; label: string; icon: LucideIcon }[] = [
  { value: "mobile-app", label: "Mobile app", icon: Smartphone },
  { value: "email", label: "Email", icon: Mail },
  { value: "dashboard", label: "Dashboard", icon: LayoutDashboard },
];

const severities: { value: AlertSeverity; label: string }[] = [
  { value: "critical", label: "Critical" },
  { value: "review", label: "Review" },
  { value: "info", label: "Info" },
];

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function isRuleProfile(value: string): value is RuleProfile {
  return value === "Home Guard" || value === "Store Monitor";
}

function isSeverity(value: string): value is AlertSeverity {
  return value === "critical" || value === "review" || value === "info";
}

function formatDays(days: string[]) {
  if (days.length === weekdays.length) {
    return "Every day";
  }
  if (weekdays.slice(0, 5).every((day) => days.includes(day)) && days.length === 5) {
    return "Weekdays";
  }
  if (weekdays.slice(5).every((day) => days.includes(day)) && days.length === 2) {
    return "Weekends";
  }
  return days.length > 0 ? days.join(", ") : "No days selected";
}

function formatTimeWindow(rule: Rule) {
  const timeRange =
    rule.startTime === "00:00" && rule.endTime === "23:59"
      ? "All day"
      : `${rule.startTime} - ${rule.endTime}`;
  return `${formatDays(rule.days)} · ${timeRange}`;
}

function ChannelList({ values }: { values: RuleChannel[] }) {
  return (
    <div aria-label="Notification channels" className="flex flex-wrap gap-2" role="group">
      {values.length > 0 ? (
        values.map((channel) => {
          const option = channels.find((item) => item.value === channel);
          if (!option) {
            return null;
          }
          const Icon = option.icon;

          return (
            <span
              className="bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs"
              key={channel}
            >
              <Icon aria-hidden="true" className="size-3.5" />
              {option.label}
            </span>
          );
        })
      ) : (
        <span className="text-muted-foreground text-xs">No channels selected</span>
      )}
    </div>
  );
}

function DeleteRuleDialog({ rule, onDelete }: { rule: Rule; onDelete: (ruleId: string) => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button aria-label={`Delete ${rule.name}`} size="icon-sm" variant="ghost">
          <Trash2 aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this rule?</AlertDialogTitle>
          <AlertDialogDescription>
            &quot;{rule.name}&quot; will be removed from this prototype view only.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => onDelete(rule.id)} variant="destructive">
            Delete rule
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function RuleCard({
  rule,
  cameras,
  zones,
  onEdit,
  onDelete,
  onEnabledChange,
}: {
  rule: Rule;
  cameras: Camera[];
  zones: Zone[];
  onEdit: (rule: Rule) => void;
  onDelete: (ruleId: string) => void;
  onEnabledChange: (ruleId: string, enabled: boolean) => void;
}) {
  const cameraNames = rule.cameraCodes
    .map((code) => cameras.find((camera) => camera.code === code)?.name ?? code)
    .join(", ");
  const zoneName = zones.find((zone) => zone.id === rule.zoneId)?.name ?? "Any zone";

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">{rule.name}</CardTitle>
            <StatusBadge status={rule.severity} />
          </div>
          <CardDescription>{rule.description}</CardDescription>
        </div>
        <CardAction className="flex items-center gap-1">
          <Button aria-label={`Edit ${rule.name}`} onClick={() => onEdit(rule)} size="icon-sm" variant="ghost">
            <Pencil aria-hidden="true" />
          </Button>
          <DeleteRuleDialog onDelete={onDelete} rule={rule} />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <div className="flex items-start gap-2 text-sm">
            <CameraIcon aria-hidden="true" className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            <div className="flex min-w-0 flex-wrap gap-1.5">
              <span className="text-muted-foreground">Cameras:</span>
              {rule.cameraCodes.map((code) => (
                <Badge key={code} variant="outline">
                  {cameras.find((camera) => camera.code === code)?.code ?? code}
                </Badge>
              ))}
            </div>
          </div>
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span>{cameraNames}</span>
            <span aria-hidden="true">·</span>
            <span>Zone: {zoneName}</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <Clock3 aria-hidden="true" className="size-4 shrink-0" />
            <span>{formatTimeWindow(rule)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t pt-3">
          <p className="text-muted-foreground text-xs">
            Cooldown: {rule.cooldownMinutes} min
          </p>
          <ChannelList values={rule.channels} />
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <div className="flex flex-col">
            <span className="text-sm font-medium">{rule.enabled ? "Enabled" : "Disabled"}</span>
            <span className="text-muted-foreground text-xs">Local prototype state</span>
          </div>
          <Switch
            aria-label={`${rule.enabled ? "Disable" : "Enable"} ${rule.name}`}
            checked={rule.enabled}
            onCheckedChange={(checked) => onEnabledChange(rule.id, checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function RuleEditorDialog({
  open,
  onOpenChange,
  profile,
  rule,
  cameras,
  zones,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: RuleProfile;
  rule?: Rule;
  cameras: Camera[];
  zones: Zone[];
  onSave: (draft: RuleDraft) => void;
}) {
  const templates = [...ruleTemplates[profile], customRuleTemplate];
  const firstTemplate = ruleTemplates[profile][0] ?? customRuleTemplate;
  const [templateId, setTemplateId] = useState(rule?.templateId ?? firstTemplate.id);
  const [name, setName] = useState(rule?.name ?? firstTemplate.name);
  const [description, setDescription] = useState(rule?.description ?? firstTemplate.description);
  const [cameraCodes, setCameraCodes] = useState(rule?.cameraCodes ?? (cameras[0] ? [cameras[0].code] : []));
  const [zoneId, setZoneId] = useState(rule?.zoneId ?? "all");
  const [startTime, setStartTime] = useState(rule?.startTime ?? "09:00");
  const [endTime, setEndTime] = useState(rule?.endTime ?? "18:00");
  const [days, setDays] = useState(rule?.days ?? weekdays.slice(0, 5));
  const [severity, setSeverity] = useState<AlertSeverity>(rule?.severity ?? firstTemplate.severity);
  const [cooldown, setCooldown] = useState(String(rule?.cooldownMinutes ?? 10));
  const [selectedChannels, setSelectedChannels] = useState<RuleChannel[]>(rule?.channels ?? ["dashboard"]);
  const [errors, setErrors] = useState<{
    name?: string;
    cameras?: string;
    days?: string;
    channels?: string;
    time?: string;
    cooldown?: string;
  }>({});

  function chooseTemplate(nextTemplateId: string) {
    const template = templates.find((item) => item.id === nextTemplateId);
    if (!template) {
      return;
    }

    setTemplateId(template.id);
    setName(template.name);
    setDescription(template.description);
    setSeverity(template.severity);
    setErrors((current) => ({ ...current, name: undefined }));
  }

  function toggleCamera(code: string, checked: boolean) {
    setCameraCodes((current) => {
      if (checked) {
        return current.includes(code) ? current : [...current, code];
      }

      return current.filter((item) => item !== code);
    });
    setErrors((current) => ({ ...current, cameras: undefined }));
  }

  function toggleDay(day: string, checked: boolean) {
    setDays((current) => (checked ? [...current, day] : current.filter((item) => item !== day)));
    setErrors((current) => ({ ...current, days: undefined }));
  }

  function toggleChannel(channel: RuleChannel, checked: boolean) {
    setSelectedChannels((current) => {
      if (checked) {
        return current.includes(channel) ? current : [...current, channel];
      }

      return current.filter((item) => item !== channel);
    });
    setErrors((current) => ({ ...current, channels: undefined }));
  }

  function submitRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};

    if (!name.trim()) {
      nextErrors.name = "Enter a rule name.";
    }
    if (cameraCodes.length === 0) {
      nextErrors.cameras = "Select at least one camera.";
    }
    if (days.length === 0) {
      nextErrors.days = "Select at least one day.";
    }
    if (selectedChannels.length === 0) {
      nextErrors.channels = "Select at least one notification channel.";
    }
    const cooldownMinutes = Number(cooldown);
    if (!startTime || !endTime) {
      nextErrors.time = "Choose both a start and end time.";
    }
    if (cooldown.trim() === "" || !Number.isInteger(cooldownMinutes) || cooldownMinutes < 0) {
      nextErrors.cooldown = "Enter a cooldown of 0 minutes or more.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSave({
      name: name.trim(),
      profile,
      templateId,
      description,
      cameraCodes,
      zoneId: zoneId === "all" ? null : zoneId,
      startTime,
      endTime,
      days: weekdays.filter((day) => days.includes(day)),
      severity,
      cooldownMinutes,
      channels: selectedChannels,
      enabled: rule?.enabled ?? true,
    });
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form className="grid gap-5" noValidate onSubmit={submitRule}>
          <DialogHeader>
            <DialogTitle>{rule ? "Edit rule" : "New rule"}</DialogTitle>
            <DialogDescription>
              Configure a sample {profile} rule. Changes stay in this page only.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="rule-template">Template</FieldLabel>
              <Select onValueChange={chooseTemplate} value={templateId}>
                <SelectTrigger className="w-full" id="rule-template">
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {templates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="rule-name">Rule name</FieldLabel>
              <Input
                aria-invalid={Boolean(errors.name)}
                id="rule-name"
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
                value={name}
              />
              {errors.name && <FieldDescription>{errors.name}</FieldDescription>}
            </Field>
          </FieldGroup>

          <FieldSet data-invalid={Boolean(errors.cameras)}>
            <FieldLegend>Cameras</FieldLegend>
            <div className="grid gap-2 sm:grid-cols-2">
              {cameras.map((camera) => (
                <Field key={camera.code} orientation="horizontal">
                  <Checkbox
                    aria-invalid={Boolean(errors.cameras)}
                    checked={cameraCodes.includes(camera.code)}
                    id={`rule-camera-${camera.code}`}
                    onCheckedChange={(checked) => toggleCamera(camera.code, checked === true)}
                  />
                  <FieldLabel className="font-normal" htmlFor={`rule-camera-${camera.code}`}>
                    {camera.name} <span className="text-muted-foreground">({camera.code})</span>
                  </FieldLabel>
                </Field>
              ))}
            </div>
            {errors.cameras && <FieldDescription>{errors.cameras}</FieldDescription>}
          </FieldSet>

          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="rule-zone">Zone</FieldLabel>
              <Select onValueChange={setZoneId} value={zoneId}>
                <SelectTrigger className="w-full" id="rule-zone">
                  <SelectValue placeholder="Choose a zone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Any zone</SelectItem>
                    {zones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        {zone.name} - {zone.type}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="rule-severity">Severity</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (isSeverity(value)) {
                    setSeverity(value);
                  }
                }}
                value={severity}
              >
                <SelectTrigger className="w-full" id="rule-severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {severities.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>

          <FieldSet data-invalid={Boolean(errors.days || errors.time)}>
            <FieldLegend>Time window</FieldLegend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.time)}>
                <FieldLabel htmlFor="rule-start-time">Start time</FieldLabel>
                <Input
                  aria-invalid={Boolean(errors.time)}
                  id="rule-start-time"
                  onChange={(event) => {
                    setStartTime(event.target.value);
                    setErrors((current) => ({ ...current, time: undefined }));
                  }}
                  type="time"
                  value={startTime}
                />
              </Field>
              <Field data-invalid={Boolean(errors.time)}>
                <FieldLabel htmlFor="rule-end-time">End time</FieldLabel>
                <Input
                  aria-invalid={Boolean(errors.time)}
                  id="rule-end-time"
                  onChange={(event) => {
                    setEndTime(event.target.value);
                    setErrors((current) => ({ ...current, time: undefined }));
                  }}
                  type="time"
                  value={endTime}
                />
              </Field>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {weekdays.map((day) => (
                <Field className="w-auto" key={day} orientation="horizontal">
                  <Checkbox
                    checked={days.includes(day)}
                    id={`rule-day-${day}`}
                    onCheckedChange={(checked) => toggleDay(day, checked === true)}
                  />
                  <FieldLabel className="font-normal" htmlFor={`rule-day-${day}`}>
                    {day}
                  </FieldLabel>
                </Field>
              ))}
            </div>
            {errors.days && <FieldDescription>{errors.days}</FieldDescription>}
            {errors.time && <FieldDescription>{errors.time}</FieldDescription>}
          </FieldSet>

          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.cooldown)}>
              <FieldLabel htmlFor="rule-cooldown">Cooldown (minutes)</FieldLabel>
              <Input
                aria-invalid={Boolean(errors.cooldown)}
                id="rule-cooldown"
                min={0}
                onChange={(event) => {
                  setCooldown(event.target.value);
                  setErrors((current) => ({ ...current, cooldown: undefined }));
                }}
                type="number"
                value={cooldown}
              />
              {errors.cooldown && <FieldDescription>{errors.cooldown}</FieldDescription>}
            </Field>
            <FieldSet data-invalid={Boolean(errors.channels)}>
              <FieldLegend>Notification channels</FieldLegend>
              <div className="flex flex-wrap gap-3">
                {channels.map(({ value, label, icon: Icon }) => (
                  <Field className="w-auto" key={value} orientation="horizontal">
                    <Checkbox
                      aria-invalid={Boolean(errors.channels)}
                      checked={selectedChannels.includes(value)}
                      id={`rule-channel-${value}`}
                      onCheckedChange={(checked) => toggleChannel(value, checked === true)}
                    />
                    <FieldLabel className="font-normal" htmlFor={`rule-channel-${value}`}>
                      <Icon aria-hidden="true" className="size-4" />
                      {label}
                    </FieldLabel>
                  </Field>
                ))}
              </div>
              {errors.channels && <FieldDescription>{errors.channels}</FieldDescription>}
            </FieldSet>
          </FieldGroup>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">{rule ? "Save changes" : "Add rule"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RulesPage({
  initialRules,
  cameras,
  initialZones,
}: {
  initialRules: Rule[];
  cameras: Camera[];
  initialZones: Zone[];
}) {
  const [rules, setRules] = useState(initialRules);
  const zones = initialZones;
  const [activeProfile, setActiveProfile] = useState<RuleProfile>("Home Guard");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | undefined>();
  const [editorVersion, setEditorVersion] = useState(0);
  const [nextLocalId, setNextLocalId] = useState(initialRules.length + 1);

  function openEditor(rule?: Rule) {
    setEditingRule(rule);
    setEditorVersion((current) => current + 1);
    setEditorOpen(true);
  }

  function saveRule(draft: RuleDraft) {
    if (editingRule) {
      setRules((current) => current.map((rule) => (rule.id === editingRule.id ? { ...draft, id: rule.id } : rule)));
      toast.success("Prototype: rule changes updated in this view.");
    } else {
      const id = `RUL-LOCAL-${String(nextLocalId).padStart(3, "0")}`;
      setRules((current) => [...current, { ...draft, id }]);
      setNextLocalId((current) => current + 1);
      toast.success("Prototype: rule added to this view.");
    }
    setEditorOpen(false);
  }

  function deleteRule(ruleId: string) {
    setRules((current) => current.filter((rule) => rule.id !== ruleId));
    toast("Prototype: rule removed from this view.");
  }

  function changeEnabled(ruleId: string, enabled: boolean) {
    setRules((current) => current.map((rule) => (rule.id === ruleId ? { ...rule, enabled } : rule)));
    toast(`Prototype: rule ${enabled ? "enabled" : "disabled"} in this view.`);
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/rules/zones">Manage zones</Link>
            </Button>
            <Button onClick={() => openEditor()} type="button">
              <Plus aria-hidden="true" data-icon="inline-start" />
              New rule
            </Button>
          </>
        }
        description="Configure sample monitoring behavior for your cameras."
        title="Rules"
      />
      <DemoBanner />

      <Tabs
        className="gap-4"
        onValueChange={(value) => {
          if (isRuleProfile(value)) {
            setActiveProfile(value);
          }
        }}
        value={activeProfile}
      >
        <TabsList className="w-full justify-start sm:w-fit">
          <TabsTrigger value="Home Guard">Home Guard</TabsTrigger>
          <TabsTrigger value="Store Monitor">Store Monitor</TabsTrigger>
        </TabsList>
        {(["Home Guard", "Store Monitor"] as const).map((profile) => {
          const profileRules = rules.filter((rule) => rule.profile === profile);

          return (
            <TabsContent className="grid gap-4" key={profile} value={profile}>
              {profileRules.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                  {profileRules.map((rule) => (
                    <RuleCard
                      cameras={cameras}
                      key={rule.id}
                      onDelete={deleteRule}
                      onEdit={openEditor}
                      onEnabledChange={changeEnabled}
                      rule={rule}
                      zones={zones}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  action={
                    <Button onClick={() => openEditor()} type="button">
                      <Plus aria-hidden="true" data-icon="inline-start" />
                      Add a rule
                    </Button>
                  }
                  description={`Add a sample rule to the ${profile} profile.`}
                  icon={ShieldCheck}
                  title="No rules in this profile"
                />
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      <RuleEditorDialog
        key={editorVersion}
        cameras={cameras}
        onOpenChange={setEditorOpen}
        onSave={saveRule}
        open={editorOpen}
        profile={editingRule?.profile ?? activeProfile}
        rule={editingRule}
        zones={zones}
      />
    </main>
  );
}
