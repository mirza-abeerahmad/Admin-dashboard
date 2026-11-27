import type { ReactNode } from "react";

import { AlertTriangle, Camera, CameraOff, ShieldCheck, type LucideIcon } from "lucide-react";

import { cn } from "cn";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { AlertSeverity, CameraStatus } from "@/data/mock";

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, eyebrow, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">{eyebrow}</p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

type StatusVariant = CameraStatus | AlertSeverity | "offline";

const statusLabels: Record<StatusVariant, string> = {
  connected: "Connected",
  offline: "Offline",
  attention: "Attention",
  critical: "Critical",
  review: "Review",
  info: "Info",
};

const statusStyles: Record<StatusVariant, string> = {
  connected: "border-primary/25 bg-primary/10 text-primary",
  offline: "border-destructive/25 bg-destructive/10 text-destructive",
  attention: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  critical: "border-destructive/25 bg-destructive/10 text-destructive",
  review: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  info: "border-border bg-muted text-muted-foreground",
};

export function StatusBadge({
  status,
  children,
  className,
}: {
  status: StatusVariant;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Badge className={cn("gap-1.5", statusStyles[status], className)} variant="outline">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children ?? statusLabels[status]}
    </Badge>
  );
}

export function DemoBanner() {
  return (
    <Alert className="flex flex-wrap items-center gap-x-3 gap-y-2 border-border bg-muted/40 py-3" role="note">
      <ShieldCheck aria-hidden="true" className="text-primary" />
      <AlertDescription className="min-w-0 flex-1 text-sm">
        <span className="text-foreground font-medium">Demo interface.</span> Sample data, no live feeds or AI service
        connected.
      </AlertDescription>
      <Badge variant="outline">Sample data</Badge>
    </Alert>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon = AlertTriangle,
  action,
  className,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Empty className={cn("min-h-64 border", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action}
    </Empty>
  );
}

export function CameraPlaceholder({ offline = false, className }: { offline?: boolean; className?: string }) {
  const Icon = offline ? CameraOff : Camera;

  return (
    <div
      aria-label="Preview not connected"
      className={cn(
        "bg-muted text-muted-foreground flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border",
        className,
      )}
      role="img"
    >
      <Icon aria-hidden="true" className="size-6" />
      <span className="text-xs">Preview not connected</span>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading page" className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <div className="grid gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton className="h-28" key={index} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </main>
  );
}
