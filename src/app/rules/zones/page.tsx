import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { DemoBanner, EmptyState, PageHeader } from "@/components/neurosight/foundation";
import { Button } from "@/components/ui/button";

export default function RuleZonesPage() {
  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader description="Review sample camera zones and boundaries." title="Zones" />
      <DemoBanner />
      <EmptyState
        action={
          <Button asChild variant="outline">
            <Link href="/rules">View rules</Link>
          </Button>
        }
        description="Zone management will be available in a future prototype step."
        icon={ShieldCheck}
        title="Zone management is coming soon"
      />
    </main>
  );
}
