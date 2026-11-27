import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock3, MapPin } from "lucide-react";

import { CameraPlaceholder, DemoBanner, PageHeader, StatusBadge } from "@/components/neurosight/foundation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cameras } from "@/data/mock";

export default async function CameraDetailsPage({ params }: PageProps<"/cameras/[id]">) {
  const { id } = await params;
  const camera = cameras.find((item) => item.code === id);

  if (!camera) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/cameras">Back to cameras</Link>
          </Button>
        }
        description={`${camera.code} · ${camera.location}`}
        eyebrow="Camera details"
        title={camera.name}
      />
      <DemoBanner />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <CameraPlaceholder offline={camera.streamStatus === "offline"} />
        <Card>
          <CardHeader>
            <CardTitle>Camera status</CardTitle>
            <CardDescription>Sample connection and liveness information.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground text-sm">Status</span>
              <StatusBadge status={camera.status} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground text-sm">Liveness</span>
              <StatusBadge
                status={
                  camera.liveness.status === "pass"
                    ? "connected"
                    : camera.liveness.status === "spoof-attempt"
                      ? "critical"
                      : "info"
                }
              >
                {camera.liveness.status === "pass"
                  ? "Pass"
                  : camera.liveness.status === "spoof-attempt"
                    ? "Spoof attempt"
                    : "Not checked"}
              </StatusBadge>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin aria-hidden="true" className="text-muted-foreground size-4" />
              {camera.location}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock3 aria-hidden="true" className="text-muted-foreground size-4" />
              Last seen {camera.lastSeen}
            </div>
            <div className="text-muted-foreground grid grid-cols-2 gap-3 border-t pt-4 text-sm">
              <span>Protocol: {camera.protocol}</span>
              <span>FPS: {camera.fps}</span>
              <span className="col-span-2">Resolution: {camera.resolution}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
