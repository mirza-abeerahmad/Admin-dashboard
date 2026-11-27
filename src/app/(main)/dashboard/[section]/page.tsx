import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  BellRing,
  Camera,
  ChartNoAxesCombined,
  MonitorPlay,
  ScanFace,
  Settings2,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DemoBanner, EmptyState, PageHeader } from "@/components/neurosight/foundation";

const sections = {
  cameras: { title: "Cameras", icon: Camera },
  "live-view": { title: "Live View", icon: MonitorPlay },
  alerts: { title: "Alerts", icon: BellRing },
  "face-profiles": { title: "Face Profiles", icon: ScanFace },
  "users-roles": { title: "Users & Roles", icon: UsersRound },
  rules: { title: "Rules", icon: ShieldCheck },
  "event-logs": { title: "Event Logs", icon: Activity },
  reports: { title: "Reports", icon: ChartNoAxesCombined },
  settings: { title: "Settings", icon: Settings2 },
} as const;

export default async function SectionPlaceholder({ params }: PageProps<"/dashboard/[section]">) {
  const { section } = await params;

  if (!Object.hasOwn(sections, section)) {
    notFound();
  }

  const page = sections[section as keyof typeof sections];
  const Icon = page.icon;

  return (
    <main className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <PageHeader
        description="A foundation page for the NeuroSight prototype."
        eyebrow="NeuroSight workspace"
        title={page.title}
      />
      <DemoBanner />
      <EmptyState
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/default">Back to dashboard</Link>
          </Button>
        }
        description="This section is not built yet. It will use sample data only; no live service or actions are connected."
        icon={Icon}
        title={`${page.title} page coming soon`}
      />
    </main>
  );
}
